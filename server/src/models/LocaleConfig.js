import mongoose from 'mongoose';

const { Schema } = mongoose;

const DEFAULT_LOCALES = [
  { code: 'en', name: 'English', nativeName: 'English', dir: 'ltr', enabled: true },
  { code: 'am', name: 'Amharic', nativeName: 'አማርኛ', dir: 'ltr', enabled: true },
  { code: 'fr', name: 'French', nativeName: 'Français', dir: 'ltr', enabled: false },
  { code: 'ar', name: 'Arabic', nativeName: 'العربية', dir: 'rtl', enabled: false },
  { code: 'es', name: 'Spanish', nativeName: 'Español', dir: 'ltr', enabled: false },
  { code: 'de', name: 'German', nativeName: 'Deutsch', dir: 'ltr', enabled: false },
];

const localeConfigSchema = new Schema(
  {
    key: { type: String, default: 'singleton', unique: true },
    defaultLocale: { type: String, default: 'en' },
    locales: {
      type: [{
        code: { type: String, required: true, match: /^[a-z]{2,3}(-[A-Za-z0-9]{2,8})?$/ },
        name: { type: String, required: true },
        nativeName: { type: String, required: true },
        dir: { type: String, enum: ['ltr', 'rtl'], default: 'ltr' },
        enabled: { type: Boolean, default: true },
        _id: false,
      }],
      default: DEFAULT_LOCALES,
    },
    // UI dictionary overrides edited from the admin: { am: { nav: { home: '...' } } }
    translations: { type: Schema.Types.Mixed, default: () => ({}) },
  },
  { timestamps: true, minimize: false }
);

localeConfigSchema.statics.getSingleton = async function () {
  return this.findOneAndUpdate(
    { key: 'singleton' },
    { $setOnInsert: { key: 'singleton', defaultLocale: 'en', locales: DEFAULT_LOCALES, translations: {} } },
    { upsert: true, new: true }
  );
};

export default mongoose.model('LocaleConfig', localeConfigSchema);
