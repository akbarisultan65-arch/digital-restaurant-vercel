export const themeConfig = {
  restaurants: {
    'kabul-palace': {
      heroImage:
        'https://images.pexels.com/photos/20380169/pexels-photo-20380169.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    },
    'shamama-burgers': {
      heroImage:
        'https://images.pexels.com/photos/32568165/pexels-photo-32568165.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    },
  } as Record<string, { heroImage?: string }>,
};

export function getRestaurantTheme(slug: string) {
  return (
    themeConfig.restaurants[slug] ?? {
      heroImage:
        'https://images.pexels.com/photos/14590691/pexels-photo-14590691.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    }
  );
}
