export default function fileCleanser(data, collection) {
  if (collection == "poi") {
    return cleansePoi(data)
  } else if (collection == "products") {
    return cleanseProducts(data)
  } else if (collection == "prices") {
    return cleansePrices(data)
  }
}


function cleansePoi(data) {
  try {
    let poi = data.elements;
    poi = poi.map((item) => ({
      lat: item.lat,
      long: item.lon,
      name: item.tags.name,
      shop: item.tags.shop,
    }));
    poi = poi.filter((item) => item.name != undefined);
    return poi;
  } catch (e) {
    return [];
  }
}

function cleanseProducts(data) {
  console.log(data)
  try {
    if (data.categories) {
      var categoriesDictionary = {};
      var subcategoriesDictionary = {};
      data.categories.forEach(function (category) {
        categoriesDictionary[category.id] = category.name;
        category.subcategories.forEach(function (subcategory) {
          subcategoriesDictionary[subcategory.uuid] = subcategory.name;
        });
      });
      const products = data.products.map((item) => ({
        name: item.name,
        category: categoriesDictionary[item.category],
        subcategory: subcategoriesDictionary[item.subcategory],
        image_url: item.image_url
      }));
      return products;
    } else {
      return data;
    }
  } catch (e) {
    return [];
  }
}

function cleansePrices(data) {
  console.log(data.data)
  try {
    const pricesData = data.data;
    return pricesData;
  } catch (e) {
    return [];
  }
}