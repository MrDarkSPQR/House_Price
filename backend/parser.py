import time
import random
import re
import pandas as pd
import os
from selenium import webdriver
from selenium.webdriver.chrome.service import Service
from selenium.webdriver.common.by import By
from selenium.webdriver.chrome.options import Options
from webdriver_manager.chrome import ChromeDriverManager

FILE_NAME = "uzhhorod_apartments_raw.csv"
START_PAGE = 1
END_PAGE = 57 

def setup_driver():
    options = Options()
    options.add_argument('--headless=new') 
    options.add_argument('--disable-blink-features=AutomationControlled')
    options.add_argument('--window-size=1920,1080')
    options.add_argument('user-agent=Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36')
    
    driver = webdriver.Chrome(service=Service(ChromeDriverManager().install()), options=options)
    driver.execute_script("Object.defineProperty(navigator, 'webdriver', {get: () => undefined})")
    return driver

def save_to_csv(data_list):
    """Дописує дані у CSV файл одразу після кожної сторінки"""
    df = pd.DataFrame(data_list)
    file_exists = os.path.isfile(FILE_NAME)
    df.to_csv(FILE_NAME, mode='a', index=False, header=not file_exists, encoding='utf-8-sig')

def parse_apartment_page(driver, link):
    """Заходить всередину квартири і збирає деталі"""
    driver.get(link)
    time.sleep(random.uniform(2, 3)) 

    data = {
        'link': link, 'price': None, 'address': None, 'complex': None,
        'rooms': None, 'area': None, 'floor': None, 'renovation': None, 'year': None
    }

    try:
        prices = driver.find_elements(By.XPATH, "//*[contains(text(), 'грн')]")
        for p in prices:
            if "грн" in p.text and any(c.isdigit() for c in p.text) and len(p.text) < 30:
                data['price'] = p.text.strip().split('\n')[0]
                break


        all_text = driver.find_elements(By.XPATH, "//div | //span | //h1 | //h2")
        for block in all_text:
            t = block.text.strip()
            if 4 < len(t) < 100:
                if "ЖК" in t and not data['complex']:
                    data['complex'] = t
                if any(word in t.lower() for word in ["вулиця", "вул.", "провулок", "площа"]) and not data['address']:
                    data['address'] = t

        props = driver.find_elements(By.XPATH, "//div[contains(@class, 'RealtyProperties_item') or contains(@class, 'PropertyItem_item')]")
        for pr in props:
            text = pr.text.lower().replace('\n', ' ')
            if "кімнат" in text and not data['rooms']: data['rooms'] = text
            elif "м²" in text and "/" in text and not data['area']: data['area'] = text
            elif "поверх" in text and not data['floor']: data['floor'] = text
            elif "рік" in text and not data['year']: data['year'] = text
            elif any(word in text for word in ["ремонт", "будівельників", "новобудова", "стан"]) and not data['renovation']:
                data['renovation'] = text
                
    except Exception as e:
        print(f"Помилка при зборі даних квартири: {e}")
    
    return data

def main():
    driver = setup_driver()
    total_scraped = 0
    
    print(f"🚀 Старт парсингу! Дані будуть зберігатися в {FILE_NAME}")
    
    try:
        for page in range(START_PAGE, END_PAGE + 1):
            page_url = f"https://lun.ua/sale/uz/flats?page={page}"
            print(f"\n📄 ОБРОБКА СТОРІНКИ {page}/{END_PAGE}...")
            
            driver.get(page_url)
            time.sleep(4)

            driver.execute_script("window.scrollTo(0, 2000);")
            time.sleep(2)

            buttons = driver.find_elements(By.XPATH, "//button[@data-event-label='goto_ad_page']")
            page_links = []
            
            for btn in buttons:
                opt = btn.get_attribute("data-event-options")
                if opt:
                    match = re.search(r'page_id:(\d+)', opt)
                    if match:
                        page_links.append(f"https://lun.ua/realty/{match.group(1)}")
            
            page_links = list(set(page_links))
            print(f"Знайдено {len(page_links)} об'єктів на сторінці. Починаю збір деталей...")
            
            page_data = []
            for i, link in enumerate(page_links, 1):
                print(f"  [{i}/{len(page_links)}] Парсимо: {link}")
                apt_info = parse_apartment_page(driver, link)
                page_data.append(apt_info)
                total_scraped += 1

            save_to_csv(page_data)
            print(f"✅ Сторінку {page} збережено! Всього зібрано: {total_scraped}")

    except KeyboardInterrupt:
        print("\n🛑 Парсинг зупинено користувачем. Всі зібрані дані збережені.")
    except Exception as e:
        print(f"\n❌ Критична помилка: {e}")
    finally:
        driver.quit()
        print(f"\n🏁 Роботу завершено. Підсумок: {total_scraped} квартир у файлі {FILE_NAME}")

if __name__ == "__main__":
    main()