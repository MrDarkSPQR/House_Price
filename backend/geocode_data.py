import pandas as pd
import numpy as np
import time
import re
import random
from geopy.geocoders import Nominatim
from geopy.exc import GeocoderTimedOut
from tqdm import tqdm

DISTRICT_COORDINATES = {
    'Центр': [48.6226, 22.2977], 'Новий': [48.6080, 22.2650],
    'Боздош': [48.6150, 22.2740], 'БАМ': [48.6330, 22.2900],
    'Садовий/Шахта': [48.6380, 22.3100], 'Радванка/Промислова': [48.6120, 22.3150],
    'Галагури': [48.6250, 22.2850], 'Вокзал': [48.6090, 22.2980],
    'Минай': [48.5950, 22.2650], 'Аеропорт': [48.6350, 22.2650],
    'Дравці/Горяни/Доманинці': [48.5900, 22.3200], 'Вербник/Свепомоц': [48.6180, 22.3050]
}

districts_map = {
    'Боздош': ['слов\'янська', 'радіщева', 'радищева', 'бобяка', 'баб\'яка', 'володимирська', 'гленца', 'климпуша', 'лінтура', 'тегзи', ' residents park', 'riverville', 'silver one', 'будапешт', 'щасливий', 'маєток боздош', 'uzh towers', 'боздош', 'парус riverside', 'графіт'],
    'Новий': ['park land', 'crystal', 'легоцького', 'west towers', 'в4', 'nova city', 'капушанська', 'грушевського', 'перемоги', 'можайського', 'минайська', 'богомольця', 'city line', 'корона', 'сакура', 'братійчук', 'національної гвардії', 'генерала свободи', 'балога', 'вишневий сад', 'сторожницький', 'flower residence', 'home', 'новий', 'city park', 'тлехаса', 'міцкевича', 'вілмоша ковача', 'компотний'],
    'Центр': ['корзо', 'волошина', 'духновича', 'собранецька', 'мукачівська', 'петефі', 'кошицька', 'швабська', 'dream city', 'берчені', 'капітульна', 'набережна', 'малий галагов', 'великий галагов', 'duna', 'грот', 'родовід', 'центр', 'valencia', 'panorama', 'smart story', 'avenue', 'провулок', 'площа', 'кафедральний'],
    'БАМ': ['grand hills', 'мальовнича', 'dream hills', 'green land', 'університетська', 'заньковецької', 'чорновола', 'митна', 'бам', 'ужну', 'сікорського', 'марко вовчок', 'одеська', 'мартина', 'університетський', 'клочурака'],
    'Садовий/Шахта': ['загорська', 'загорський', 'шахта', 'оноківська', 'електрозаводська', 'садовий', 'for life', 'кармелюка', 'озерний', 'continent west', 'єнківська', 'єньківська', 'мала прага', 'фогарашія', 'тютюнова'],
    'Радванка/Промислова': ['гагаріна', 'радванка', 'українська', 'шумна', 'fly town', 'шишкіна', 'приходька', 'острівна', 'другетів', '44 avenue', 'тіхого', 'антонівська'],
    'Галагури': ['галагури', 'запорізька', 'sherwood', 'royal park', 'закарпатська'],
    'Аеропорт': ['аеропорт', 'баварія', 'bavaria group', 'європейський квартал', 'кавказька'],
    'Вокзал': ['вокзал', 'карпатської україни', 'зоряний', 'станційна', 'залізнична'],
    'Минай': ['минай', 'квадрат'],
    'Дравці/Горяни/Доманинці': ['дравці', 'горяни', 'доманинці', 'доманинська', 'митрака'],
    'Вербник/Свепомоц': ['вербник', 'французький двір', 'руська', 'свепомоц', 'оазис', 'новака']
}

def assign_district(row):
    text = (str(row['address']) + " " + str(row['complex'])).lower()
    if text.strip() == '' or 'ванна' in text:
        return 'Невідомо'
    for d, keys in districts_map.items():
        if any(k in text for k in keys):
            return d
    return 'Інший'

def extract_address(text):
    if not text or pd.isna(text):
        return None
    text = str(text).lower()
    match = re.search(r'(вул\.?|вулиця|площа|проспект|провулок|набережна)[^,\n]*', text)
    if match:
        addr = match.group(0)
        addr = re.sub(r'будинок', '', addr)
        addr = re.sub(r'\s+', ' ', addr).strip()
        return addr
    return None

def geocode_clean():
    print("1. Завантаження та ML-фільтрація...")
    df = pd.read_csv("uzhhorod_dataset_raw.csv")
    df = df.drop_duplicates(subset=['link'])
    df['price'] = df['price'].astype(str).str.replace(r'\D', '', regex=True)
    df['price'] = pd.to_numeric(df['price'], errors='coerce')
    df['rooms'] = df['rooms'].astype(str).str.extract(r'(\d+)').astype(float)
    df['area'] = df['area'].astype(str).str.split('/').str[0].str.extract(r'(\d+\.?\d*)').astype(float)
    
    df = df.dropna(subset=['price', 'area', 'rooms'])
    df = df[(df['price'] >= 500000) & (df['price'] <= 15000000)]
    df = df[(df['area'] >= 20) & (df['area'] <= 200)]
    df = df[df['rooms'] <= 5]
    
    df['address'] = df['address'].fillna('')
    df['complex'] = df['complex'].fillna('')
    
    df['district'] = df.apply(assign_district, axis=1)
    df = df[df['district'] != 'Невідомо']
    df = df[df['district'] != 'Інший']
    
    print(f"Кількість валідних квартир: {len(df)}")

    clean_addresses = []
    for _, row in df.iterrows():
        addr = extract_address(row['address'])
        if not addr:
            addr = extract_address(row['complex'])
        clean_addresses.append(addr)
    
    df['clean_address'] = clean_addresses

    geolocator = Nominatim(user_agent="aura_estate_diploma_v4")
    lats, lngs, exact = [], [], []
    success = 0
    
    print("2. Геокодування чистих адрес...")
    for i, row in tqdm(df.iterrows(), total=len(df)):
        
        if row['clean_address']:
            query = f"{row['clean_address']}, Ужгород, Україна"
            try:
                location = geolocator.geocode(query, timeout=5)
                if location:
                    lats.append(location.latitude)
                    lngs.append(location.longitude)
                    exact.append(True)
                    success += 1
                else:
                    base = DISTRICT_COORDINATES[row['district']]
                    lats.append(base[0] + random.uniform(-0.003, 0.003))
                    lngs.append(base[1] + random.uniform(-0.004, 0.004))
                    exact.append(False)
            except GeocoderTimedOut:
                base = DISTRICT_COORDINATES[row['district']]
                lats.append(base[0])
                lngs.append(base[1])
                exact.append(False)
            
            time.sleep(1.1) 
        else:
            base = DISTRICT_COORDINATES[row['district']]
            lats.append(base[0] + random.uniform(-0.003, 0.003))
            lngs.append(base[1] + random.uniform(-0.004, 0.004))
            exact.append(False)

    df['lat'] = lats
    df['lng'] = lngs
    df['is_exact'] = exact

    export_df = df[['link', 'address', 'clean_address', 'complex', 'district', 'rooms', 'area', 'price', 'lat', 'lng', 'is_exact']]
    export_df.to_csv("uzhhorod_map_data.csv", index=False)
    
    print("\n" + "="*40)
    print("ГЕОКОДУВАННЯ ЗАВЕРШЕНО!")
    print(f"✅ Точно знайдено: {success} адрес")
    print(f"🔄 Фолбек (розміщено в районі): {len(df) - success} адрес")
    print(f"Дані збережено у: uzhhorod_map_data.csv")
    print("="*40)

if __name__ == "__main__":
    geocode_clean()