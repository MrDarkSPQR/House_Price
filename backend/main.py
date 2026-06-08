import os  
import joblib
import numpy as np
import pandas as pd
import PIL.Image
import io
import datetime
from typing import Optional

from fastapi import FastAPI, UploadFile, File, Depends, HTTPException, Header
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, EmailStr
from google import genai
from dotenv import load_dotenv  

from motor.motor_asyncio import AsyncIOMotorClient
from passlib.context import CryptContext
from jose import jwt, JWTError
from bson import ObjectId
from bson.errors import InvalidId

load_dotenv()

MONGO_DETAILS = os.getenv("MONGO_DETAILS")
SECRET_KEY = os.getenv("SECRET_KEY")
ALGORITHM = os.getenv("ALGORITHM", "HS256")
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
client_db = AsyncIOMotorClient(MONGO_DETAILS)
db = client_db.aura_estate

client_ai = genai.Client(api_key=GEMINI_API_KEY)

app = FastAPI()
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

try:
    pipeline = joblib.load('model_pipeline.pkl')
    features = joblib.load('model_features.pkl')
    print("Модель ML завантажена!")
except Exception as e:
    print(f"Помилка ML: {e}")

try:
    map_db = pd.read_csv('uzhhorod_map_data.csv')
    map_db = map_db.where(pd.notnull(map_db), None)
    print(f"База карти: {len(map_db)} точок.")
except:
    map_db = pd.DataFrame()

class UserCreate(BaseModel):
    email: EmailStr
    password: str

class ValuationRequest(BaseModel):
    district: str
    area: float
    rooms: int
    floor_current: int
    floor_total: int
    year: int
    renovation: str

async def refresh_user_tokens(user):
    if user["email"] == "mrdarklord56@gmail.com":
        if user["tokens"] < 5000:
            await db.users.update_one({"_id": user["_id"]}, {"$set": {"tokens": 9999}})
            user["tokens"] = 9999
        return user

    now = datetime.datetime.utcnow()
    last_regen = user.get("last_regen", now)
    hours_passed = (now - last_regen).total_seconds() / 3600
    if hours_passed >= 24:
        await db.users.update_one(
            {"_id": user["_id"]}, 
            {"$set": {"tokens": 25, "last_regen": now}}
        )
        user["tokens"] = 25
        user["last_regen"] = now
    return user

async def get_current_user(authorization: Optional[str] = Header(None)):
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Неавторизований")
    try:
        token = authorization.split(" ")[1]
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        email = payload.get("sub")
        user = await db.users.find_one({"email": email})
        if not user: raise Exception()
        return await refresh_user_tokens(user)
    except:
        raise HTTPException(status_code=401, detail="Сесія застаріла")

@app.post("/api/register")
async def register(user: UserCreate):
    if await db.users.find_one({"email": user.email}):
        raise HTTPException(status_code=400, detail="Цей email вже зареєстровано")
    
    initial_tokens = 9999 if user.email == "mrdarklord56@gmail.com" else 25
    new_user = {
        "email": user.email,
        "password": pwd_context.hash(user.password),
        "tokens": initial_tokens,
        "last_regen": datetime.datetime.utcnow()
    }
    await db.users.insert_one(new_user)
    return {"status": "success"}

@app.post("/api/login")
async def login(user: UserCreate):
    db_user = await db.users.find_one({"email": user.email})
    if not db_user or not pwd_context.verify(user.password, db_user["password"]):
        raise HTTPException(status_code=400, detail="Невірний пароль або email")
    db_user = await refresh_user_tokens(db_user)
    token = jwt.encode({"sub": db_user["email"], "exp": datetime.datetime.utcnow() + datetime.timedelta(hours=24)}, SECRET_KEY, algorithm=ALGORITHM)
    return {
        "access_token": token, 
        "token_type": "bearer", 
        "tokens": db_user["tokens"],
        "email": db_user["email"]
    }

@app.post("/api/analyze-photo")
async def analyze_photo(file: UploadFile = File(...), user: dict = Depends(get_current_user)):
    if user["email"] != "mrdarklord56@gmail.com" and user["tokens"] < 5:
        raise HTTPException(status_code=403, detail="Недостатньо токенів (треба 5)")
    try:
        content = await file.read()
        image = PIL.Image.open(io.BytesIO(content)).convert("RGB")
        prompt = "Analyze this apartment photo. Return ONLY ONE WORD: [new, renovated, good, needs-work, poor]. Return nothing else."
        response = client_ai.models.generate_content(model='gemini-2.5-flash', contents=[prompt, image])
        res_text = response.text.strip().lower()
        final_state = next((s for s in ["new", "renovated", "good", "needs-work", "poor"] if s in res_text), "good")
        
        if user["email"] != "mrdarklord56@gmail.com":
            await db.users.update_one({"_id": user["_id"]}, {"$inc": {"tokens": -5}})
            return {"renovation": final_state, "tokens_left": user["tokens"] - 5}
        return {"renovation": final_state, "tokens_left": 9999}
    except Exception as e:
        return {"error": str(e)}

@app.post("/api/predict")
async def predict(data: ValuationRequest, user: dict = Depends(get_current_user)):
    if user["email"] != "mrdarklord56@gmail.com" and user["tokens"] < 5:
        raise HTTPException(status_code=403, detail="Недостатньо токенів (треба 5)")
    
    age = max(0, 2025 - data.year)
    ml_reno = {"new": "новобудова", "renovated": "з ремонтом", "good": "з ремонтом", "needs-work": "без ремонту", "poor": "без ремонту"}.get(data.renovation, "невідомо")
    
    input_data = pd.DataFrame([{
        'rooms': data.rooms, 'area': data.area, 'floor_current': data.floor_current, 'floor_total': data.floor_total,
        'renovation': ml_reno, 'district': data.district, 'top_complex': 'other_complex',
        'complex': 'other_complex', 'top_complex_other_complex': 1,
        'floor_ratio': data.floor_current/data.floor_total if data.floor_total > 0 else 0, 
        'is_first_floor': int(data.floor_current==1),
        'is_top_floor': int(data.floor_current==data.floor_total), 'area_per_room': data.area/data.rooms if data.rooms > 0 else 0,
        'building_age': age, 'is_new': int(age<=5)
    }])[features]
    
    price = int(np.expm1(pipeline.predict(input_data)[0]))
    
    similar = []
    if not map_db.empty:
        df_sim = map_db[map_db['district'] == data.district].copy()
        price_margin = price * 0.25
        df_price = df_sim[(df_sim['price'] >= price - price_margin) & (df_sim['price'] <= price + price_margin)]
        if not df_price.empty:
            df_sim = df_price
            
        area_margin = data.area * 0.25
        df_area = df_sim[(df_sim['area'] >= data.area - area_margin) & (df_sim['area'] <= data.area + area_margin)]
        if not df_area.empty:
            df_sim = df_area

        df_sim['price_diff'] = abs(df_sim['price'] - price)
        df_sim = df_sim.sort_values(by='price_diff').head(10)

        for _, r in df_sim.iterrows():
            similar.append({
                "id": str(r.name), 
                "lat": r['lat'], 
                "lng": r['lng'], 
                "price": r['price'], 
                "address": r['address'] if r['address'] is not None else "", 
                "rooms": r['rooms'], 
                "area": r['area']
            })

    await db.history.insert_one({
        "user_email": user["email"], 
        "date": datetime.datetime.utcnow(), 
        "data": data.dict(), 
        "price": price,
        "similar_properties": similar
    })

    if user["email"] != "mrdarklord56@gmail.com":
        await db.users.update_one({"_id": user["_id"]}, {"$inc": {"tokens": -5}})
        return {"predicted_price": price, "tokens_left": user["tokens"] - 5, "similar_properties": similar}
    return {"predicted_price": price, "tokens_left": 9999, "similar_properties": similar}

@app.get("/api/history")
async def get_history(user: dict = Depends(get_current_user)):
    cursor = db.history.find({"user_email": user["email"]}).sort("date", -1)
    res = await cursor.to_list(length=50)
    for r in res: r["_id"] = str(r["_id"])
    return res

@app.get("/api/properties")
def properties():
    if map_db.empty:
        return {"properties": []}
    clean_df = map_db.replace({np.nan: None})
    return {"properties": clean_df.to_dict(orient='records')}

@app.get("/api/user/me")
async def get_me(user: dict = Depends(get_current_user)):
    return {"email": user["email"], "tokens": user["tokens"]}

@app.delete("/api/history/{item_id}")
async def delete_history_item(item_id: str, user: dict = Depends(get_current_user)):
    if not ObjectId.is_valid(item_id):
        raise HTTPException(400, detail="invalid_id")
        
    res = await db.history.delete_one({"_id": ObjectId(item_id), "user_email": user["email"]})
    if res.deleted_count == 0:
        raise HTTPException(404, detail="not_found")
        
    return {"status": "success", "msg_key": "item_deleted"}