export function buildTree(list) {
  const tree = {};
  list.forEach((item) => {
    if (!tree[item.category]) {
      tree[item.category] = {
        id: item.category,
        depth: 1,
        name: item.category,
        children: [],
      };
    }
    const subcategoryNode = tree[item.category].children.find(
      (child) => child.id === item.subcategory
    );
    if (!subcategoryNode) {
      tree[item.category].children.push({
        id: item.subcategory,
        depth: 2,
        name: item.subcategory,
        children: [],
      });
    }
    tree[item.category].children.forEach((child) => {
      if (child.id === item.subcategory) {
        child.children.push({
          id: item.id,
          depth: 3,
          name: item.name,
        });
      }
    });
  });
  return Object.values(tree);
}

export function findDepth(tree, name, depth = 1) {
  console.log(`searching for : ${name}`)
  for (const node of tree) {
    if (node.name === name) {
      return depth;
    }
    if (node.children) {
      const result = findDepth(node.children, name, depth + 1);
      if (result) {
        return result;
      }
    }
  }
  return null;
}
