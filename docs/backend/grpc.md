# اتصال gRPC به Workflow

کلاینت Workflow از بستهٔ `@afra/service-wire` می‌آید و در `AppModule` با `WorkflowClientModule.registerAsync` ثبت شده است. تنظیمات آن از بخش `grpc` در `AppConfigModule` خوانده می‌شود.

## تنظیم آدرس

```env
WORKFLOW_GRPC_URL=localhost:50051
```

مقدار را به‌شکل `host:port` و با آدرس واقعی سرویس از دید برنامه تنظیم کنید. در کانتینر، `localhost` به همان کانتینر اشاره دارد؛ در صورت نیاز از نام سرویس شبکه استفاده کنید. مقدار خالی یا تعریف‌نشده هنگام راه‌اندازی خطا ایجاد می‌کند. بعد از تغییر محیط، برنامه را دوباره اجرا کنید.

ثبت موجود در `AppModule` به این شکل است و نیازی به ثبت دوبارهٔ آن در ماژول‌های دیگر نیست:

```ts
WorkflowClientModule.registerAsync({
  imports: [ConfigModule],
  inject: [ConfigService],
  useFactory: (config: ConfigService) => ({
    url: config.getOrThrow<GrpcConfig>('grpc').workflowUrl,
  }),
});
```

`GrpcConfig` از `@libs/common` و `ConfigModule` و `ConfigService` از `@nestjs/config` وارد می‌شوند. مسیر فایل proto و نام package توسط خود `@afra/service-wire` تنظیم می‌شوند.

## استفاده از سرویس

`WorkflowService` را در یک provider تزریق کنید. متدهای آن `Promise` برمی‌گردانند:

```ts
import { Injectable } from '@nestjs/common';
import { WorkflowService } from '@afra/service-wire';

@Injectable()
export class ExampleService {
  constructor(private readonly workflow: WorkflowService) {}

  async checkWorkflow() {
    return this.workflow.ping();
  }

  async getCase(caseId: string) {
    return this.workflow.getCase({ caseId });
  }
}
```

## متدهای WorkflowService

نمونه‌های زیر فرض می‌کنند `workflow` یک نمونهٔ تزریق‌شده از `WorkflowService` است. شناسه‌ها و مقادیر صرفاً نمونه‌اند. نام فیلدها مطابق قرارداد TypeScript نسخهٔ نصب‌شدهٔ بسته است. خطاهای اتصال و خطاهای سرویس به فراخواننده منتقل می‌شوند.

### `ping()`

وضعیت اتصال و وابستگی‌های گزارش‌شده توسط سرویس را دریافت می‌کند و ورودی ندارد:

```ts
const result = await workflow.ping();
// WorkflowPingResponse: { connect: boolean; mysql: boolean; aifinance: boolean }
```

### `createCase(request)`

یک پرونده با پیام‌های انتخاب‌شده ایجاد می‌کند:

```ts
const result = await workflow.createCase({
  groupId: 'group-1',
  customerId: 'customer-1',
  caseType: 'example',
  messages: [{ messageId: 'message-1', messageVersionId: 'version-1' }],
  actorId: 'user-1',
});
// CreateCaseResponse: { caseId: string; status: string }
```

ورودی `CreateCaseRequest` است؛ `messages` آرایه‌ای از `SelectedMessage` با دو فیلد `messageId` و `messageVersionId` است.

### `getCase(request)`

اطلاعات پرونده را با شناسه دریافت می‌کند:

```ts
const result = await workflow.getCase({ caseId: 'case-1' });
// GetCaseResponse:
// { caseId: string; caseNumber: string; caseType: string; status: string;
//   createdAt: string; updatedAt: string; currentRevisionId: string }
```

ورودی از نوع `GetCaseRequest` است و فقط `caseId` دارد.

### `startAiRun(request)`

یک اجرای AI را برای پرونده درخواست می‌کند:

```ts
const result = await workflow.startAiRun({
  caseId: 'case-1',
  actorId: 'user-1',
});
// StartAiRunResponse: { runId: string; status: string }
```

ورودی `StartAiRunRequest` است. برای دریافت وضعیت اجرای برگردانده‌شده می‌توان از `getAiRun` استفاده کرد.

### `getAiRun(request)`

وضعیت و نتیجهٔ یک اجرای AI را دریافت می‌کند:

```ts
const result = await workflow.getAiRun({ caseId: 'case-1', runId: 'run-1' });
// GetAiRunResponse:
// { runId: string; caseId: string; status: string; resultJson: string;
//   errorMessage: string; requestedAt: string; finishedAt: string }
```

ورودی `GetAiRunRequest` است. `resultJson` در قرارداد یک رشته است؛ مصرف‌کننده در صورت نیاز آن را به JSON تبدیل می‌کند.

### `createRevision(request)`

یک نسخهٔ جدید برای پرونده ایجاد می‌کند:

```ts
const result = await workflow.createRevision({
  caseId: 'case-1',
  actorId: 'user-1',
  dataJson: JSON.stringify({ amount: 100 }),
  changeReason: 'update',
});
// CreateRevisionResponse: { caseId: string; revisionId: string; revisionNumber: number }
```

ورودی `CreateRevisionRequest` است و `dataJson` باید رشته باشد.

### `approveCase(request)`

تأیید نسخهٔ مشخصی از پرونده را درخواست می‌کند:

```ts
const result = await workflow.approveCase({
  caseId: 'case-1',
  revisionId: 'revision-1',
  actorId: 'user-1',
  comment: 'approved',
});
// ApproveCaseResponse: { caseId: string; revisionId: string; status: string }
```

ورودی از نوع `ApproveCaseRequest` است. نوع‌های درخواست و پاسخ از `@afra/service-wire` قابل دریافت هستند. متد `onModuleInit` نیز بخشی از چرخهٔ عمر Nest است و برای فراخوانی دستی طراحی نشده است.
