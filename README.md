# WINDOW PRO
Откройте index.html в отдельном профиле браузера для проверки автономной версии. Используйте тестовые заказы. Перед обновлением сохраните резервную копию. Демонстрационная страница находится в site/index.html.

Для проверки каталога запустите `python3 tests/check_catalog.py`. Нужны Python 3 и openpyxl. После изменения справочника выполните `python3 catalog/build.py`. Команда `python3 catalog/workbook.py prices.xlsx` создаёт шаблон цен. Источники и ограничения перечислены в catalog/SOURCES.md.

Для проверки страницы установите Python Playwright и Chromium в /usr/bin/chromium и выполните `python3 tests/site.py`.
