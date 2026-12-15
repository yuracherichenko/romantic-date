РОМАНТИЧЕСКОЕ ПРИГЛАШЕНИЕ В ТЕАТР — NETLIFY + RESEND

В проект добавлена серверная функция Netlify. Браузер отправляет дату и время на
/.netlify/functions/send-date, а функция отправляет письмо через Resend.
Адрес получателя и API-ключ не находятся в клиентском JavaScript.

1. СОЗДАЙТЕ УЧЁТНЫЕ ЗАПИСИ
- Netlify: https://app.netlify.com/
- Resend: https://resend.com/

2. НАСТРОЙТЕ ОТПРАВИТЕЛЯ В RESEND
В Resend откройте Domains и добавьте собственный домен. Добавьте предложенные DNS-записи
у регистратора домена и дождитесь статуса Verified. Затем в API Keys создайте ключ
с разрешением отправки писем.
Для production используйте адрес отправителя на своём подтверждённом домене,
например Theatre Date <hello@your-domain.com>.

3. ОПУБЛИКУЙТЕ ПРОЕКТ НА NETLIFY
Важно: простой drag-and-drop статических файлов не подходит — нужно загрузить и
развернуть папку netlify/functions.
Рекомендуемый вариант через GitHub:
- Создайте репозиторий GitHub и загрузите ВСЕ файлы проекта, включая netlify.toml
  и папку netlify/functions.
- В Netlify выберите Add new site → Import an existing project.
- Подключите GitHub и выберите этот репозиторий.
- Build command оставьте пустым, Publish directory укажите public.
- Нажмите Deploy site.

Альтернатива через Netlify CLI из папки проекта:
  npm install -g netlify-cli
  netlify login
  netlify deploy --prod

4. ДОБАВЬТЕ ПЕРЕМЕННЫЕ ОКРУЖЕНИЯ В NETLIFY
В панели сайта откройте Site configuration → Environment variables и добавьте:
RESEND_API_KEY       = секретный ключ Resend (обычно начинается с re_)
NOTIFY_EMAIL         = yurachernicheno@gmail.com
RESEND_FROM_EMAIL    = Theatre Date <hello@your-verified-domain.com>

Если Netlify предлагает выбрать scope, убедитесь, что переменные доступны Functions.
Не вставляйте ключ в script.js, netlify.toml или публичный репозиторий.
После добавления переменных запустите новый deploy.

5. ПРОВЕРЬТЕ РАБОТУ
Откройте сайт, пройдите приглашение, выберите будущие дату и время.
Убедитесь, что появилось финальное окно, затем проверьте входящие и «Спам» у
 yurachernicheno@gmail.com. При ошибке откройте Netlify → Functions → send-date → Logs.

ВАЖНО
- Дата и время не показываются на финальном экране посетительницы.
- Успешный экран показывается после положительного ответа Resend API. Это означает,
  что Resend принял запрос, но письмо всё ещё может попасть в спам.
- Для лучшей доставляемости настройте SPF, DKIM и DMARC по инструкциям Resend.
- Проверка даты рождения остаётся игровой проверкой на стороне браузера.
