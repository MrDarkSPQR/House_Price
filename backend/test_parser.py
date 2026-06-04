import time
import re
from selenium import webdriver
from selenium.webdriver.chrome.service import Service
from selenium.webdriver.common.by import By
from selenium.webdriver.chrome.options import Options
from webdriver_manager.chrome import ChromeDriverManager

def smart_parser_v5():
    print("Запускаю Парсера v5 (Хакерський рівень)...")
    options = Options()
    options.add_argument('--disable-blink-features=AutomationControlled')
    driver = webdriver.Chrome(service=Service(ChromeDriverManager().install()), options=options)

    try:
        print("Відкриваю каталог квартир Ужгорода...")
        driver.get("https://lun.ua/sale/uz/flats")
        time.sleep(5)

        driver.execute_script("window.scrollTo(0, 1500);")
        time.sleep(3)

        print("Шукаю приховані ID квартир у кнопках...")
        buttons = driver.find_elements(By.XPATH, "//button[@data-event-label='goto_ad_page']")
        
        links = []
        for btn in buttons:
            options_text = btn.get_attribute("data-event-options")
            if options_text:
                match = re.search(r'page_id:(\d+)', options_text)
                if match:
                    page_id = match.group(1)
                    real_link = f"https://lun.ua/realty/{page_id}"
                    if real_link not in links:
                        links.append(real_link)

        print(f"Знайдено РЕАЛЬНИХ посилань (розшифровано з кнопок): {len(links)}.")
        
        if not links:
            print("Знову по нулях. Значить кнопки не встигли провантажитись.")
            return

        print("Беремо перші 3 для тесту.\n")

        for i, link in enumerate(links[:3], 1):
            print(f"--- КВАРТИРА {i} ---")
            print(f"Лінк: {link}")
            driver.get(link)
            time.sleep(4) 

            apartment_data = {
                'price': None, 'address': None, 'complex': None,
                'rooms': None, 'area': None, 'floor': None, 
                'renovation': None, 'year': None
            }

            prices = driver.find_elements(By.XPATH, "//*[contains(text(), 'грн')]")
            for p in prices:
                if "грн" in p.text and any(c.isdigit() for c in p.text) and len(p.text) < 30:
                    apartment_data['price'] = p.text.strip().split('\n')[0]
                    break

            all_text_blocks = driver.find_elements(By.XPATH, "//div | //span | //h1 | //h2")
            for block in all_text_blocks:
                text = block.text.strip()
                if 4 < len(text) < 100:
                    if "ЖК" in text and not apartment_data['complex']:
                        apartment_data['complex'] = text.replace('\n', ' ')
                    if any(word in text.lower() for word in ["вулиця", "вул.", "провулок", "проспект", "площа", "шосе"]) and not apartment_data['address']:
                        apartment_data['address'] = text.replace('\n', ' ')

            properties = driver.find_elements(By.XPATH, "//div[contains(@class, 'RealtyProperties_item') or contains(@class, 'PropertyItem_item')]")
            
            for prop in properties:
                text = prop.text.lower().replace('\n', ' ')
                if "кімнат" in text and not apartment_data['rooms']:
                    apartment_data['rooms'] = text
                elif "м²" in text and "/" in text and not apartment_data['area']:
                    apartment_data['area'] = text
                elif "поверх" in text and not apartment_data['floor']:
                    apartment_data['floor'] = text
                elif "рік" in text and not apartment_data['year']:
                    apartment_data['year'] = text
                elif any(word in text for word in ["ремонт", "будівельників", "новобудова", "стан"]) and not apartment_data['renovation']:
                    apartment_data['renovation'] = text

            for key, value in apartment_data.items():
                print(f"{key.capitalize()}: {value}")
            print("-" * 30)

    except Exception as e:
        print(f"Виникла помилка: {e}")
    finally:
        driver.quit()
        print("Браузер закрито.")

if __name__ == "__main__":
    smart_parser_v5()