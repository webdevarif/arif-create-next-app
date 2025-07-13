// Remove useTranslations from this file and accept t as a parameter with proper typing
export const getPlans = (
    t: (key: string, values?: Record<string, any>) => string
  ) => [
    {
      handle: 'FREE',
      name: t('FREE'),
      description: t('FREE_DESCRIPTION'),
      price: 0,
      currency: t('CURRENCY'),
      billing_cycle: t('BILLING_CYCLE'),
      features: [
        { title: t('feature_1'), is_available: true },
        { title: t('feature_2'), is_available: true },
        { title: t('feature_3'), is_available: true },
        { title: t('feature_4'), is_available: true },
        { title: t('feature_5'), is_available: true },
        { title: t('feature_6'), is_available: true },
        { title: t('feature_7'), is_available: false },
        { title: t('feature_8'), is_available: false },
        { title: t('feature_9'), is_available: false },
        { title: t('feature_10'), is_available: false },
        { title: t('feature_11'), is_available: false },
      ]
    },
    {
      handle: 'BASIC',
      name: t('BASIC'),
      description: t('BASIC_DESCRIPTION'),
      price: 1500,
      currency: t('CURRENCY'),
      popular: t('POPULAR'),
      billing_cycle: t('BILLING_CYCLE'),
      features: [
        { title: t('feature_12'), is_available: true },
        { title: t('feature_13'), is_available: true },
        { title: t('feature_14'), is_available: true },
        { title: t('feature_15'), is_available: true },
        { title: t('feature_16'), is_available: true },
        { title: t('feature_17'), is_available: true },
        { title: t('feature_7'), is_available: true },
        { title: t('feature_8'), is_available: true },
        { title: t('feature_9'), is_available: true },
        { title: t('feature_10'), is_available: true },
        { title: t('feature_11'), is_available: false },
      ]
    },
    {
      handle: 'PRO',
      name: t('PRO'),
      description: t('PRO_DESCRIPTION'),
      price: 2600,
      currency: t('CURRENCY'),
      billing_cycle: t('BILLING_CYCLE'),
      features: [
        { title: t('feature_18'), is_available: true },
        { title: t('feature_19'), is_available: true },
        { title: t('feature_20'), is_available: true },
        { title: t('feature_21'), is_available: true },
        { title: t('feature_22'), is_available: true },
        { title: t('feature_23'), is_available: true },
        { title: t('feature_7'), is_available: true },
        { title: t('feature_8'), is_available: true },
        { title: t('feature_9'), is_available: true },
        { title: t('feature_10'), is_available: true },
        { title: t('feature_11'), is_available: true },
      ]
    },
    {
      handle: 'ENTERPRISE',
      name: t('ENTERPRISE'),
      description: t('ENTERPRISE_DESCRIPTION'),
      price: 7000,
      currency: t('CURRENCY'),
      billing_cycle: t('BILLING_CYCLE'),
      features: [
        { title: t('feature_24'), is_available: true },
        { title: t('feature_25'), is_available: true },
        { title: t('feature_26'), is_available: true },
        { title: t('feature_27'), is_available: true },
        { title: t('feature_28'), is_available: true },
        { title: t('feature_23'), is_available: true },
        { title: t('feature_7'), is_available: true },
        { title: t('feature_8'), is_available: true },
        { title: t('feature_9'), is_available: true },
        { title: t('feature_10'), is_available: true },
        { title: t('feature_11'), is_available: true },
      ]
    }
  ];