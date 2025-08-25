import React from 'react';
import TreeView from '@mui/lab/TreeView';
import TreeItem from '@mui/lab/TreeItem';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';

export default function Tree({ list, onClickLeaf })  {
  const renderTree = (items) => (
    <TreeItem key={items._id} nodeId={items._id} label={items.category}>
      {renderLeaf(items)}
    </TreeItem>
  );

  const renderLeaf = (leaf) => (
    <TreeItem
      key={leaf._id}
      nodeId={leaf._id}
      label={leaf.name}
      onClick={() => onClickLeaf(leaf)}
    />
  );

  const buildTree = (items) => {
    const treeMap = {};

    // Create a map of categories and subcategories
    items.forEach((item) => {
      const { category, subcategory } = item;
      if (!treeMap[category]) {
        treeMap[category] = {};
      }
      if (!treeMap[category][subcategory]) {
        treeMap[category][subcategory] = [];
      }
      treeMap[category][subcategory].push(item);
    });

    // Build the tree structure
    return Object.keys(treeMap).map((category) => (
      <TreeItem key={category} nodeId={category} label={category}>
        {Object.keys(treeMap[category]).map((subcategory) => (
          <TreeItem key={subcategory} nodeId={subcategory} label={subcategory}>
            {treeMap[category][subcategory].map((leaf) => renderLeaf(leaf))}
          </TreeItem>
        ))}
      </TreeItem>
    ));
  };

  return (
    <TreeView
      defaultCollapseIcon={<ExpandMoreIcon />}
      defaultExpandIcon={<ChevronRightIcon />}
    >
      {buildTree(list)}
    </TreeView>
  );
};
