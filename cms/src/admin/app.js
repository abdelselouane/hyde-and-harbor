// Admin panel customization: brand the login/menu and show which environment you are editing.
export default {
  config: {
    locales: ['en'],
    translations: {
      en: {
        'app.components.LeftMenu.navbrand.title': 'Hyde & Harbor',
        'app.components.LeftMenu.navbrand.workplace': (process.env.STRAPI_ADMIN_APP_ENV || 'dev').toUpperCase() + ' environment',
        'Auth.form.welcome.title': 'Hyde & Harbor',
        'Auth.form.welcome.subtitle': 'Sign in to the studio CMS',
      },
    },
    theme: {
      light: { colors: { primary100: '#F4EFE6', primary200: '#EDE3CB', primary500: '#A98230', primary600: '#8E6C25', primary700: '#0E1F3C', buttonPrimary500: '#A98230', buttonPrimary600: '#8E6C25' } },
      dark:  { colors: { primary500: '#C39A45', primary600: '#A98230', primary700: '#F4EFE6', buttonPrimary500: '#C39A45', buttonPrimary600: '#A98230' } },
    },
    tutorials: false,
    notifications: { releases: false },
  },
  bootstrap() {},
};
