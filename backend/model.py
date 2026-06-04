import pandas as pd
import numpy as np
import xgboost as xgb
import category_encoders as ce
from sklearn.model_selection import KFold, cross_val_score, train_test_split
from sklearn.pipeline import Pipeline
from sklearn.metrics import mean_absolute_error, r2_score
import joblib

def train_and_evaluate(file_path="dataset_ml.csv"):
    try:
        df = pd.read_csv(file_path)
    except FileNotFoundError:
        print(f"Error: {file_path} not found.")
        return

    df = df.dropna()

    X = df.drop(columns=['price'])
    y = np.log1p(df['price'])

    pipeline = Pipeline([
        ('encoder', ce.TargetEncoder(cols=['district', 'renovation', 'top_complex'])),
        ('model', xgb.XGBRegressor(
            n_estimators=600,
            learning_rate=0.03,
            max_depth=5,
            subsample=0.8,
            colsample_bytree=0.8,
            random_state=42,
            n_jobs=-1
        ))
    ])

    kf = KFold(n_splits=5, shuffle=True, random_state=42)
    cv_scores = cross_val_score(pipeline, X, y, cv=kf, scoring='r2')
    
    print(f"\n--- CROSS-VALIDATION (Pure) ---")
    print(f"R2 CV: {cv_scores.mean():.4f} (+/- {cv_scores.std():.4f})")

    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)
    
    pipeline.fit(X_train, y_train)
    y_pred_log = pipeline.predict(X_test)
    
    y_test_real = np.expm1(y_test)
    y_pred_real = np.expm1(y_pred_log)
    
    mae = mean_absolute_error(y_test_real, y_pred_real)
    r2 = r2_score(y_test_real, y_pred_real)

    print("\n--- TEST SET RESULT ---")
    print(f"R2 Test: {r2:.4f}")
    print(f"MAE Test: {mae:,.0f} грн")

    pipeline.fit(X, y)
    
    joblib.dump(pipeline, 'model_pipeline.pkl')
    joblib.dump(X.columns.tolist(), 'model_features.pkl')
    print("\nFinal Pipeline saved (model_pipeline.pkl)")

if __name__ == "__main__":
    train_and_evaluate()