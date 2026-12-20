import { generateDailyHoroscope } from './lib/ai/generate'
import { dimensionLabel } from './lib/ai/prompts'
import { SUPPORTED_LOCALES, detectLocale, detectCurrency, isRTL } from './lib/i18n'
;(async () => {
  console.log('语言总数:', SUPPORTED_LOCALES.length)
  console.log('墨西哥自动语言:', detectLocale({ countryCode: 'MX', acceptLanguage: 'es-MX' }))
  console.log('印度自动语言:', detectLocale({ countryCode: 'IN', acceptLanguage: 'hi-IN' }))
  console.log('南非自动语言/币种:', detectLocale({ countryCode: 'ZA' }), detectCurrency('ZA'))
  console.log('阿拉伯语RTL:', isRTL('ar'), '希伯来语RTL:', isRTL('he'))
  console.log('维度标签 泰语:', dimensionLabel('career', 'th'), '| 印地语:', dimensionLabel('mood', 'hi'))
  for (const loc of ['es','hi','th']) {
    const r = await generateDailyHoroscope({ sign: 'aries', date: '2026-12-19', locale: loc })
    console.log(`[${loc}] isMock=${r.isMock} model=${r.model} 正文=${r.object.dimensions[0].body.slice(0,90)}`)
  }
})()
