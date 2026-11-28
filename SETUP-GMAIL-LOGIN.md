# ការកំណត់ការចូលតាម Gmail (Admin: imreun.ai@gmail.com)

មានតែ Gmail ដែលមានក្នុងបញ្ជី (Google Sheet) ប៉ុណ្ណោះ ទើបចូលប្រើប្រព័ន្ធបាន។ Admin គ្រប់គ្រងបញ្ជីក្នុងផ្ទាំង «៥. អ្នកប្រើ» នៃ App។

## ១. បង្កើត Google OAuth Client ID
1. ចូល https://console.cloud.google.com → បង្កើត Project ថ្មី។
2. APIs & Services → **OAuth consent screen** → User type: External → បំពេញឈ្មោះ App និងអ៊ីមែល → រក្សាទុក។ ចុច **Publish app** (In production) ដើម្បីឱ្យ Gmail ណាក៏ចូលបាន (scope មូលដ្ឋានមិនត្រូវការផ្ទៀងផ្ទាត់ទេ)។
3. Credentials → Create credentials → **OAuth client ID** → Web application →
   Authorized JavaScript origins: `https://imreun-ai.github.io`
4. ចម្លង **Client ID**។

## ២. បង្កើតសេវា Apps Script
1. បង្កើត Google Sheet ថ្មី → Extensions → Apps Script។
2. បិទភ្ជាប់មាតិកាឯកសារ `apps-script/Code.gs` ហើយជំនួស `CLIENT_ID` ដោយតម្លៃពីជំហាន ១។
3. Deploy → New deployment → Web app → Execute as: **Me**, Who has access: **Anyone** → Deploy (អនុញ្ញាតសិទ្ធិ)។
4. ចម្លង **Web app URL** (បញ្ចប់ដោយ `/exec`)។
   ប្រសិនបើកែកូដពេលក្រោយ ត្រូវ Deploy → Manage deployments → Edit → New version។

## ៣. ភ្ជាប់ទៅ App
កែឯកសារ `config.js` ក្នុង GitHub ដាក់ `clientId` និង `scriptUrl` រួច commit។ រង់ចាំ ~១ នាទី ហើយ Ctrl+Shift+R។

## ៤. គ្រប់គ្រងអ្នកប្រើ
Admin ចូលដោយ imreun.ai@gmail.com → ផ្ទាំង «៥. អ្នកប្រើ» → បន្ថែម/លុប/បិទ Gmail។
