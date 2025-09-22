# 🔄 نظام Refresh Token التلقائي

## ✅ تم تحديث النظام ليدعم Refresh Token التلقائي!

### 🔧 **الميزات المضافة:**

#### 🔄 **Refresh Token التلقائي:**

- **عند استقبال 401** → يتم إرسال طلب refresh تلقائياً
- **عند نجاح refresh** → يتم إعادة الطلب الأصلي مع التوكن الجديد
- **عند فشل refresh** → يتم logout تلقائي ومسح جميع البيانات

#### 🚪 **Logout التلقائي:**

- **عند فشل refresh token** → logout فوري
- **مسح جميع البيانات** من SecureStorage
- **مسح Redux state** (auth + balance)

#### 📱 **معالجة الأخطاء:**

- **Queue system** للطلبات أثناء refresh
- **معالجة أخطاء 401** في جميع الخدمات
- **Auto-logout** عند فشل المصادقة

### 🏗️ **التحديثات المطبقة:**

#### 1. **authApi.ts** - محسن بالفعل:

```typescript
// Request interceptor - يضيف التوكن
// Response interceptor - يتعامل مع 401
// Queue system - للطلبات أثناء refresh
// Auto-logout - عند فشل refresh
```

#### 2. **balanceService.ts** - محدث:

```typescript
// استخدام authApi بدلاً من fetch
// دعم refresh token تلقائي
// معالجة أخطاء 401
```

#### 3. **balanceSlice.ts** - محسن:

```typescript
// معالجة أخطاء 401
// مسح البيانات عند فشل المصادقة
// Auto-clear عند auth errors
```

#### 4. **useAuthErrorHandler.ts** - جديد:

```typescript
// Hook لمعالجة أخطاء المصادقة
// Auto-logout عند 401
// مسح جميع البيانات
```

#### 5. **useBalance.ts** - محدث:

```typescript
// استخدام useAuthErrorHandler
// معالجة تلقائية للأخطاء
```

### 🚀 **كيفية العمل:**

#### **السيناريو العادي:**

1. **إرسال طلب** → مع access token
2. **استقبال 401** → token منتهي الصلاحية
3. **إرسال refresh** → مع refresh token
4. **استقبال tokens جديدة** → حفظها
5. **إعادة الطلب الأصلي** → مع token جديد

#### **السيناريو عند فشل refresh:**

1. **إرسال refresh** → فشل
2. **مسح جميع البيانات** → SecureStorage
3. **Logout تلقائي** → Redux state
4. **توجيه للصفحة الرئيسية** → login

### 📊 **النتيجة:**

الآن جميع طلبات API تدعم:

- ✅ **Refresh token تلقائي** عند 401
- ✅ **Queue system** للطلبات المتزامنة
- ✅ **Logout تلقائي** عند فشل المصادقة
- ✅ **معالجة أخطاء شاملة** في جميع الخدمات

**النظام جاهز للاستخدام مع حماية كاملة للمصادقة!** 🛡️
