import ethiopianRecipes from '../data/ethiopianRecipes';

const ethById = new Map(ethiopianRecipes.map((r) => [r.id, r]));

// Returns an Image source for a recipe's image field.
// Local bundled images are numbers (require()); remote ones are URL strings.
// Ethiopian recipes are re-resolved by id because require() asset ids are not
// stable when persisted in AsyncStorage (saved recipes / meal plans).
export function recipeImageSource(recipe) {
  let img = recipe?.image || recipe?.strMealThumb;
  if (recipe?.id && recipe.id.startsWith('eth-')) {
    img = ethById.get(recipe.id)?.image ?? img;
  }
  if (!img) return null;
  if (typeof img === 'number') return img;
  return { uri: img };
}
