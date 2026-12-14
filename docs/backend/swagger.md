# راهنمای Swagger

Swagger مستندات API و امکان ارسال درخواست آزمایشی را فراهم می‌کند. تنظیمات در `libs/common/src/swagger` قرار دارند و `main.ts` در صورت فعال بودن Swagger، تابع `setupSwagger` را فراخوانی می‌کند.

## تنظیمات محیطی

```env
APP_NAME=boilerplate
APP_PORT=3000
BACKEND_DOMAIN=http://localhost:3000
API_PREFIX=api
SWAGGER_ENABLED=true
SWAGGER_PATH=swagger
SWAGGER_VERSION=1.0
```

`APP_NAME` عنوان مستندات، `SWAGGER_VERSION` نسخهٔ نمایش‌داده‌شده و `SWAGGER_PATH` مسیر صفحه است. `BACKEND_DOMAIN` آدرس سروری است که مرورگر برای درخواست‌ها استفاده می‌کند و `API_PREFIX` به آن اضافه می‌شود؛ در مثال بالا آدرس پایهٔ درخواست‌ها `http://localhost:3000/api` است. پیش‌فرض مسیر و نسخه به‌ترتیب `swagger` و `1.0` است. برای غیرفعال‌کردن صفحه و مستندات، `SWAGGER_ENABLED=false` بگذارید؛ پیش‌فرض آن `true` است. پس از تغییر محیط، برنامه را دوباره اجرا کنید.

با تنظیمات بالا صفحه در `http://localhost:3000/swagger` قرار دارد. پورت `BACKEND_DOMAIN` باید با آدرسی که API از دید مرورگر روی آن در دسترس است هماهنگ باشد. اگر صفحه و API مبدأ متفاوتی دارند، مبدأ صفحه را در `APP_CORS_ORIGINS` مجاز کنید.

## احراز هویت در مستندات

دو طرح Bearer با نام‌های `access-token` و `refresh-token` تعریف شده‌اند. برای نمایش طرح موردنظر روی یک مسیر، از دکوراتور مربوط استفاده کنید:

```ts
import { Controller, Get } from '@nestjs/common';
import { Auth, RefreshAuth } from '@libs/common';

@Controller('example')
export class ExampleController {
  @Get('protected')
  @Auth()
  protectedRoute() {
    return 'protected';
  }

  @Get('refresh')
  @RefreshAuth()
  refreshRoute() {
    return 'refresh';
  }
}
```

در Swagger UI، با دکمهٔ **Authorize** مقدار توکن را برای طرح مربوط وارد کنید. Swagger آن را به‌شکل `Authorization: Bearer <token>` می‌فرستد؛ هر دو طرح از همین هدر استفاده می‌کنند و برای انتخاب توکن مناسب هر مسیر هستند. این دکوراتورها فقط مستندات را مشخص می‌کنند و به‌تنهایی توکن را اعتبارسنجی نمی‌کنند؛ برای محافظت واقعی باید guard و منطق احراز هویت جداگانه وجود داشته باشد.
