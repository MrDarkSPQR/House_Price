import pandas as pd
import numpy as np
import re

def preprocess_data(input_file="uzhhorod_dataset_raw.csv", output_file="dataset_ml.csv"):
    try:
        df = pd.read_csv(input_file)
    except FileNotFoundError:
        print(f"Error: {input_file} not found.")
        return

    df = df.drop_duplicates(subset=['link'])

    df['price'] = df['price'].astype(str).str.replace(r'\D', '', regex=True)
    df['price'] = pd.to_numeric(df['price'], errors='coerce')

    df['rooms'] = df['rooms'].astype(str).str.extract(r'(\d+)').astype(float)
    df['area'] = df['area'].astype(str).str.split('/').str[0].str.extract(r'(\d+\.?\d*)').astype(float)
    df['floor_current'] = df['floor'].astype(str).str.extract(r'поверх\s*(\d+)').astype(float)
    df['floor_total'] = df['floor'].astype(str).str.extract(r'з\s*(\d+)').astype(float)
    df['year'] = df['year'].astype(str).str.extract(r'(\d{4})').astype(float)

    df['renovation'] = df['renovation'].astype(str).str.strip().str.lower()
    df.loc[df['renovation'] == 'nan', 'renovation'] = 'невідомо'

    df['address'] = df['address'].fillna('')
    df['complex'] = df['complex'].fillna('')

    df = df.dropna(subset=['price', 'area', 'rooms'])
    
    df = df[(df['price'] >= 500000) & (df['price'] <= 15000000)]
    df = df[(df['area'] >= 20) & (df['area'] <= 200)]
    df = df[df['rooms'] <= 5]

    df = df.drop_duplicates(subset=['price', 'area', 'rooms', 'floor_current'])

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
        text_to_search = (str(row['address']) + " " + str(row['complex'])).lower()
        if text_to_search.strip() == '' or 'ванна' in text_to_search:
            return 'Невідомо'
        for district, keywords in districts_map.items():
            if any(keyword in text_to_search for keyword in keywords):
                return district
        return 'Інший'

    df['district'] = df.apply(assign_district, axis=1)
    df = df[df['district'] != 'Невідомо']

    def clean_complex(text):
        match = re.search(r'ЖК\s+([^,]+)', text)
        return match.group(1).strip().lower() if match else 'none'

    df['complex_name'] = df['complex'].apply(clean_complex)
    top_complexes = df[df['complex_name'] != 'none']['complex_name'].value_counts().head(5).index
    df['top_complex'] = df['complex_name'].apply(lambda x: x if x in top_complexes else 'other_complex')

    df['floor_ratio'] = df['floor_current'] / df['floor_total']
    df['floor_ratio'] = df['floor_ratio'].fillna(0)
    
    df['is_first_floor'] = (df['floor_current'] == 1).astype(int)
    df['is_top_floor'] = (df['floor_current'] == df['floor_total']).astype(int)
    df['area_per_room'] = df['area'] / df['rooms']

    median_year = df['year'].median()
    df['year'] = df['year'].fillna(median_year)

    df['building_age'] = np.maximum(0, 2025 - df['year'])
    df['is_new'] = (df['building_age'] <= 5).astype(int)

    df = df.drop(columns=['link', 'address', 'complex', 'complex_name', 'floor', 'year'])

    df.to_csv(output_file, index=False)
    print(f"Saved: {len(df)} rows")

if __name__ == "__main__":
    preprocess_data()