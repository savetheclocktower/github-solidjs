'use strict';

var atom = require('atom');
var lib_models_patch_patchBuffer = require('./patch-buffer.js');
require('util');

var treebase;
var hasRequiredTreebase;

function requireTreebase () {
	if (hasRequiredTreebase) return treebase;
	hasRequiredTreebase = 1;
	function TreeBase() {}

	// removes all nodes from the tree
	TreeBase.prototype.clear = function() {
	    this._root = null;
	    this.size = 0;
	};

	// returns node data if found, null otherwise
	TreeBase.prototype.find = function(data) {
	    var res = this._root;

	    while(res !== null) {
	        var c = this._comparator(data, res.data);
	        if(c === 0) {
	            return res.data;
	        }
	        else {
	            res = res.get_child(c > 0);
	        }
	    }

	    return null;
	};

	// returns iterator to node if found, null otherwise
	TreeBase.prototype.findIter = function(data) {
	    var res = this._root;
	    var iter = this.iterator();

	    while(res !== null) {
	        var c = this._comparator(data, res.data);
	        if(c === 0) {
	            iter._cursor = res;
	            return iter;
	        }
	        else {
	            iter._ancestors.push(res);
	            res = res.get_child(c > 0);
	        }
	    }

	    return null;
	};

	// Returns an iterator to the tree node at or immediately after the item
	TreeBase.prototype.lowerBound = function(item) {
	    var cur = this._root;
	    var iter = this.iterator();
	    var cmp = this._comparator;

	    while(cur !== null) {
	        var c = cmp(item, cur.data);
	        if(c === 0) {
	            iter._cursor = cur;
	            return iter;
	        }
	        iter._ancestors.push(cur);
	        cur = cur.get_child(c > 0);
	    }

	    for(var i=iter._ancestors.length - 1; i >= 0; --i) {
	        cur = iter._ancestors[i];
	        if(cmp(item, cur.data) < 0) {
	            iter._cursor = cur;
	            iter._ancestors.length = i;
	            return iter;
	        }
	    }

	    iter._ancestors.length = 0;
	    return iter;
	};

	// Returns an iterator to the tree node immediately after the item
	TreeBase.prototype.upperBound = function(item) {
	    var iter = this.lowerBound(item);
	    var cmp = this._comparator;

	    while(iter.data() !== null && cmp(iter.data(), item) === 0) {
	        iter.next();
	    }

	    return iter;
	};

	// returns null if tree is empty
	TreeBase.prototype.min = function() {
	    var res = this._root;
	    if(res === null) {
	        return null;
	    }

	    while(res.left !== null) {
	        res = res.left;
	    }

	    return res.data;
	};

	// returns null if tree is empty
	TreeBase.prototype.max = function() {
	    var res = this._root;
	    if(res === null) {
	        return null;
	    }

	    while(res.right !== null) {
	        res = res.right;
	    }

	    return res.data;
	};

	// returns a null iterator
	// call next() or prev() to point to an element
	TreeBase.prototype.iterator = function() {
	    return new Iterator(this);
	};

	// calls cb on each node's data, in order
	TreeBase.prototype.each = function(cb) {
	    var it=this.iterator(), data;
	    while((data = it.next()) !== null) {
	        if(cb(data) === false) {
	            return;
	        }
	    }
	};

	// calls cb on each node's data, in reverse order
	TreeBase.prototype.reach = function(cb) {
	    var it=this.iterator(), data;
	    while((data = it.prev()) !== null) {
	        if(cb(data) === false) {
	            return;
	        }
	    }
	};


	function Iterator(tree) {
	    this._tree = tree;
	    this._ancestors = [];
	    this._cursor = null;
	}

	Iterator.prototype.data = function() {
	    return this._cursor !== null ? this._cursor.data : null;
	};

	// if null-iterator, returns first node
	// otherwise, returns next node
	Iterator.prototype.next = function() {
	    if(this._cursor === null) {
	        var root = this._tree._root;
	        if(root !== null) {
	            this._minNode(root);
	        }
	    }
	    else {
	        if(this._cursor.right === null) {
	            // no greater node in subtree, go up to parent
	            // if coming from a right child, continue up the stack
	            var save;
	            do {
	                save = this._cursor;
	                if(this._ancestors.length) {
	                    this._cursor = this._ancestors.pop();
	                }
	                else {
	                    this._cursor = null;
	                    break;
	                }
	            } while(this._cursor.right === save);
	        }
	        else {
	            // get the next node from the subtree
	            this._ancestors.push(this._cursor);
	            this._minNode(this._cursor.right);
	        }
	    }
	    return this._cursor !== null ? this._cursor.data : null;
	};

	// if null-iterator, returns last node
	// otherwise, returns previous node
	Iterator.prototype.prev = function() {
	    if(this._cursor === null) {
	        var root = this._tree._root;
	        if(root !== null) {
	            this._maxNode(root);
	        }
	    }
	    else {
	        if(this._cursor.left === null) {
	            var save;
	            do {
	                save = this._cursor;
	                if(this._ancestors.length) {
	                    this._cursor = this._ancestors.pop();
	                }
	                else {
	                    this._cursor = null;
	                    break;
	                }
	            } while(this._cursor.left === save);
	        }
	        else {
	            this._ancestors.push(this._cursor);
	            this._maxNode(this._cursor.left);
	        }
	    }
	    return this._cursor !== null ? this._cursor.data : null;
	};

	Iterator.prototype._minNode = function(start) {
	    while(start.left !== null) {
	        this._ancestors.push(start);
	        start = start.left;
	    }
	    this._cursor = start;
	};

	Iterator.prototype._maxNode = function(start) {
	    while(start.right !== null) {
	        this._ancestors.push(start);
	        start = start.right;
	    }
	    this._cursor = start;
	};

	treebase = TreeBase;
	return treebase;
}

var rbtree;
var hasRequiredRbtree;

function requireRbtree () {
	if (hasRequiredRbtree) return rbtree;
	hasRequiredRbtree = 1;
	var TreeBase = requireTreebase();

	function Node(data) {
	    this.data = data;
	    this.left = null;
	    this.right = null;
	    this.red = true;
	}

	Node.prototype.get_child = function(dir) {
	    return dir ? this.right : this.left;
	};

	Node.prototype.set_child = function(dir, val) {
	    if(dir) {
	        this.right = val;
	    }
	    else {
	        this.left = val;
	    }
	};

	function RBTree(comparator) {
	    this._root = null;
	    this._comparator = comparator;
	    this.size = 0;
	}

	RBTree.prototype = new TreeBase();

	// returns true if inserted, false if duplicate
	RBTree.prototype.insert = function(data) {
	    var ret = false;

	    if(this._root === null) {
	        // empty tree
	        this._root = new Node(data);
	        ret = true;
	        this.size++;
	    }
	    else {
	        var head = new Node(undefined); // fake tree root

	        var dir = 0;
	        var last = 0;

	        // setup
	        var gp = null; // grandparent
	        var ggp = head; // grand-grand-parent
	        var p = null; // parent
	        var node = this._root;
	        ggp.right = this._root;

	        // search down
	        while(true) {
	            if(node === null) {
	                // insert new node at the bottom
	                node = new Node(data);
	                p.set_child(dir, node);
	                ret = true;
	                this.size++;
	            }
	            else if(is_red(node.left) && is_red(node.right)) {
	                // color flip
	                node.red = true;
	                node.left.red = false;
	                node.right.red = false;
	            }

	            // fix red violation
	            if(is_red(node) && is_red(p)) {
	                var dir2 = ggp.right === gp;

	                if(node === p.get_child(last)) {
	                    ggp.set_child(dir2, single_rotate(gp, !last));
	                }
	                else {
	                    ggp.set_child(dir2, double_rotate(gp, !last));
	                }
	            }

	            var cmp = this._comparator(node.data, data);

	            // stop if found
	            if(cmp === 0) {
	                break;
	            }

	            last = dir;
	            dir = cmp < 0;

	            // update helpers
	            if(gp !== null) {
	                ggp = gp;
	            }
	            gp = p;
	            p = node;
	            node = node.get_child(dir);
	        }

	        // update root
	        this._root = head.right;
	    }

	    // make root black
	    this._root.red = false;

	    return ret;
	};

	// returns true if removed, false if not found
	RBTree.prototype.remove = function(data) {
	    if(this._root === null) {
	        return false;
	    }

	    var head = new Node(undefined); // fake tree root
	    var node = head;
	    node.right = this._root;
	    var p = null; // parent
	    var gp = null; // grand parent
	    var found = null; // found item
	    var dir = 1;

	    while(node.get_child(dir) !== null) {
	        var last = dir;

	        // update helpers
	        gp = p;
	        p = node;
	        node = node.get_child(dir);

	        var cmp = this._comparator(data, node.data);

	        dir = cmp > 0;

	        // save found node
	        if(cmp === 0) {
	            found = node;
	        }

	        // push the red node down
	        if(!is_red(node) && !is_red(node.get_child(dir))) {
	            if(is_red(node.get_child(!dir))) {
	                var sr = single_rotate(node, dir);
	                p.set_child(last, sr);
	                p = sr;
	            }
	            else if(!is_red(node.get_child(!dir))) {
	                var sibling = p.get_child(!last);
	                if(sibling !== null) {
	                    if(!is_red(sibling.get_child(!last)) && !is_red(sibling.get_child(last))) {
	                        // color flip
	                        p.red = false;
	                        sibling.red = true;
	                        node.red = true;
	                    }
	                    else {
	                        var dir2 = gp.right === p;

	                        if(is_red(sibling.get_child(last))) {
	                            gp.set_child(dir2, double_rotate(p, last));
	                        }
	                        else if(is_red(sibling.get_child(!last))) {
	                            gp.set_child(dir2, single_rotate(p, last));
	                        }

	                        // ensure correct coloring
	                        var gpc = gp.get_child(dir2);
	                        gpc.red = true;
	                        node.red = true;
	                        gpc.left.red = false;
	                        gpc.right.red = false;
	                    }
	                }
	            }
	        }
	    }

	    // replace and remove if found
	    if(found !== null) {
	        found.data = node.data;
	        p.set_child(p.right === node, node.get_child(node.left === null));
	        this.size--;
	    }

	    // update root and make it black
	    this._root = head.right;
	    if(this._root !== null) {
	        this._root.red = false;
	    }

	    return found !== null;
	};

	function is_red(node) {
	    return node !== null && node.red;
	}

	function single_rotate(root, dir) {
	    var save = root.get_child(!dir);

	    root.set_child(!dir, save.get_child(dir));
	    save.set_child(dir, root);

	    root.red = true;
	    save.red = false;

	    return save;
	}

	function double_rotate(root, dir) {
	    root.set_child(!dir, single_rotate(root.get_child(!dir), !dir));
	    return single_rotate(root, dir);
	}

	rbtree = RBTree;
	return rbtree;
}

var bintree;
var hasRequiredBintree;

function requireBintree () {
	if (hasRequiredBintree) return bintree;
	hasRequiredBintree = 1;
	var TreeBase = requireTreebase();

	function Node(data) {
	    this.data = data;
	    this.left = null;
	    this.right = null;
	}

	Node.prototype.get_child = function(dir) {
	    return dir ? this.right : this.left;
	};

	Node.prototype.set_child = function(dir, val) {
	    if(dir) {
	        this.right = val;
	    }
	    else {
	        this.left = val;
	    }
	};

	function BinTree(comparator) {
	    this._root = null;
	    this._comparator = comparator;
	    this.size = 0;
	}

	BinTree.prototype = new TreeBase();

	// returns true if inserted, false if duplicate
	BinTree.prototype.insert = function(data) {
	    if(this._root === null) {
	        // empty tree
	        this._root = new Node(data);
	        this.size++;
	        return true;
	    }

	    var dir = 0;

	    // setup
	    var p = null; // parent
	    var node = this._root;

	    // search down
	    while(true) {
	        if(node === null) {
	            // insert new node at the bottom
	            node = new Node(data);
	            p.set_child(dir, node);
	            ret = true;
	            this.size++;
	            return true;
	        }

	        // stop if found
	        if(this._comparator(node.data, data) === 0) {
	            return false;
	        }

	        dir = this._comparator(node.data, data) < 0;

	        // update helpers
	        p = node;
	        node = node.get_child(dir);
	    }
	};

	// returns true if removed, false if not found
	BinTree.prototype.remove = function(data) {
	    if(this._root === null) {
	        return false;
	    }

	    var head = new Node(undefined); // fake tree root
	    var node = head;
	    node.right = this._root;
	    var p = null; // parent
	    var found = null; // found item
	    var dir = 1;

	    while(node.get_child(dir) !== null) {
	        p = node;
	        node = node.get_child(dir);
	        var cmp = this._comparator(data, node.data);
	        dir = cmp > 0;

	        if(cmp === 0) {
	            found = node;
	        }
	    }

	    if(found !== null) {
	        found.data = node.data;
	        p.set_child(p.right === node, node.get_child(node.left === null));

	        this._root = head.right;
	        this.size--;
	        return true;
	    }
	    else {
	        return false;
	    }
	};

	bintree = BinTree;
	return bintree;
}

var bintrees;
var hasRequiredBintrees;

function requireBintrees () {
	if (hasRequiredBintrees) return bintrees;
	hasRequiredBintrees = 1;
	bintrees = {
	    RBTree: requireRbtree(),
	    BinTree: requireBintree()
	};
	return bintrees;
}

var bintreesExports = requireBintrees();

class MultiFilePatch {
  static createNull() {
    return new this({
      patchBuffer: new lib_models_patch_patchBuffer(),
      filePatches: []
    });
  }
  constructor({
    patchBuffer,
    filePatches
  }) {
    this.filePatchesByMarker = new Map();
    this.filePatchesByPath = new Map();
    this.hunksByMarker = new Map();
    this.diffRowOffsetIndices = new Map();
    this.isPatchVisible = filePatchPath => {
      const patch = this.filePatchesByPath.get(filePatchPath);
      if (!patch) {
        return false;
      }
      return patch.getRenderStatus().isVisible();
    };
    this.getBufferRowForDiffPosition = (fileName, diffRow) => {
      const offsetIndex = this.diffRowOffsetIndices.get(fileName);
      if (!offsetIndex) {
        // eslint-disable-next-line no-console
        console.error('Attempt to compute buffer row for invalid diff position: file not included', {
          fileName,
          diffRow,
          validFileNames: Array.from(this.diffRowOffsetIndices.keys())
        });
        return null;
      }
      const {
        startBufferRow,
        index
      } = offsetIndex;
      // Specify a dummy `offset` here; it doesn't affect the comparator, but
      // TypeScript complains if it isn't present.
      const result = index.lowerBound({
        diffRow,
        offset: 0
      }).data();
      if (!result) {
        // eslint-disable-next-line no-console
        console.error('Attempt to compute buffer row for invalid diff position: diff row out of range', {
          fileName,
          diffRow
        });
        return null;
      }
      const {
        offset
      } = result;
      return startBufferRow + diffRow - offset;
    };
    this.patchBuffer = patchBuffer;
    this.filePatches = filePatches;
    // Store a map of {diffRow, offset} for each FilePatch where offset is the number of Hunk headers within the current
    // FilePatch that occur before this row in the original diff output.
    this.diffRowOffsetIndices = new Map();
    for (const filePatch of this.filePatches) {
      let filePath = filePatch.getPath();
      if (!filePath) continue;
      this.filePatchesByPath.set(filePath, filePatch);
      this.filePatchesByMarker.set(filePatch.getMarker(), filePatch);
      this.populateDiffRowOffsetIndices(filePatch);
    }
  }
  clone(opts = {}) {
    return new MultiFilePatch({
      patchBuffer: opts.patchBuffer !== undefined ? opts.patchBuffer : this.getPatchBuffer(),
      filePatches: opts.filePatches !== undefined ? opts.filePatches : this.getFilePatches()
    });
  }
  getPatchBuffer() {
    return this.patchBuffer;
  }
  getBuffer() {
    return this.getPatchBuffer().getBuffer();
  }
  getPatchLayer() {
    return this.getPatchBuffer().getLayer('patch');
  }
  getHunkLayer() {
    return this.getPatchBuffer().getLayer('hunk');
  }
  getUnchangedLayer() {
    return this.getPatchBuffer().getLayer('unchanged');
  }
  getAdditionLayer() {
    return this.getPatchBuffer().getLayer('addition');
  }
  getDeletionLayer() {
    return this.getPatchBuffer().getLayer('deletion');
  }
  getNoNewlineLayer() {
    return this.getPatchBuffer().getLayer('nonewline');
  }
  getFilePatches() {
    return this.filePatches;
  }
  getPatchForPath(filePath) {
    return this.filePatchesByPath.get(filePath);
  }
  getPathSet() {
    return this.getFilePatches().reduce((pathSet, filePatch) => {
      for (const file of [filePatch.getOldFile(), filePatch.getNewFile()]) {
        if (file.isPresent()) {
          pathSet.add(file.getPath());
        }
      }
      return pathSet;
    }, new Set());
  }
  getFilePatchAt(bufferRow) {
    if (bufferRow < 0 || bufferRow > this.patchBuffer.getBuffer().getLastRow()) {
      return undefined;
    }
    const [marker] = this.patchBuffer.findMarkers('patch', {
      intersectsRow: bufferRow
    });
    return this.filePatchesByMarker.get(marker);
  }
  getHunkAt(bufferRow) {
    if (bufferRow < 0) return undefined;
    const [marker] = this.patchBuffer.findMarkers('hunk', {
      intersectsRow: bufferRow
    });
    return this.hunksByMarker.get(marker);
  }
  getStagePatchForLines(selectedLineSet) {
    const nextPatchBuffer = new lib_models_patch_patchBuffer();
    const nextFilePatches = this.getFilePatchesContaining(selectedLineSet).map(fp => {
      return fp.buildStagePatchForLines(this.getBuffer(), nextPatchBuffer, selectedLineSet);
    });
    return this.clone({
      patchBuffer: nextPatchBuffer,
      filePatches: nextFilePatches
    });
  }
  getStagePatchForHunk(hunk) {
    return this.getStagePatchForLines(new Set(hunk.getBufferRows()));
  }
  getUnstagePatchForLines(selectedLineSet) {
    const nextPatchBuffer = new lib_models_patch_patchBuffer();
    const nextFilePatches = this.getFilePatchesContaining(selectedLineSet).map(fp => {
      return fp.buildUnstagePatchForLines(this.getBuffer(), nextPatchBuffer, selectedLineSet);
    });
    return this.clone({
      patchBuffer: nextPatchBuffer,
      filePatches: nextFilePatches
    });
  }
  getUnstagePatchForHunk(hunk) {
    return this.getUnstagePatchForLines(new Set(hunk.getBufferRows()));
  }
  getMaxSelectionIndex(selectedRows) {
    if (selectedRows.size === 0) {
      return 0;
    }
    const lastMax = Math.max(...selectedRows);
    let selectionIndex = 0;
    // counts unselected lines in changed regions from the old patch
    // until we get to the bottom-most selected line from the old patch (lastMax).
    patchLoop: for (const filePatch of this.getFilePatches()) {
      for (const hunk of filePatch.getHunks()) {
        let includesMax = false;
        for (const change of hunk.getChanges()) {
          for (const {
            intersection,
            gap
          } of change.intersectRows(selectedRows, true)) {
            // Only include a partial range if this intersection includes the last selected buffer row.
            includesMax = intersection.intersectsRow(lastMax);
            const delta = includesMax ? lastMax - intersection.start.row + 1 : intersection.getRowCount();
            if (gap) {
              // Range of unselected changes.
              selectionIndex += delta;
            }
            if (includesMax) {
              break patchLoop;
            }
          }
        }
      }
    }
    return selectionIndex;
  }
  getSelectionRangeForIndex(selectionIndex) {
    // Iterate over changed lines in this patch in order to find the
    // new row to be selected based on the last selection index.
    // As we walk through the changed lines, we whittle down the
    // remaining lines until we reach the row that corresponds to the
    // last selected index.
    let selectionRow = 0;
    let remainingChangedLines = selectionIndex;
    let foundRow = false;
    let lastChangedRow = 0;
    patchLoop: for (const filePatch of this.getFilePatches()) {
      for (const hunk of filePatch.getHunks()) {
        for (const change of hunk.getChanges()) {
          if (remainingChangedLines < change.bufferRowCount()) {
            selectionRow = change.getStartBufferRow() + remainingChangedLines;
            foundRow = true;
            break patchLoop;
          } else {
            remainingChangedLines -= change.bufferRowCount();
            lastChangedRow = change.getEndBufferRow();
          }
        }
      }
    }
    // If we never got to the last selected index, that means it is
    // no longer present in the new patch (ie. we staged the last line of the file).
    // In this case we want the next selected line to be the last changed row in the file
    if (!foundRow) {
      selectionRow = lastChangedRow;
    }
    return atom.Range.fromObject([[selectionRow, 0], [selectionRow, Infinity]]);
  }
  isDiffRowOffsetIndexEmpty(filePatchPath) {
    const diffRowOffsetIndex = this.diffRowOffsetIndices.get(filePatchPath);
    if (!diffRowOffsetIndex) {
      throw new Error('Diff row offset is missing');
    }
    return diffRowOffsetIndex.index.size === 0;
  }
  populateDiffRowOffsetIndices(filePatch) {
    let diffRow = 1;
    const index = new bintreesExports.RBTree((a, b) => a.diffRow - b.diffRow);
    let filePatchPath = filePatch.getPath();
    if (!filePatchPath) {
      throw new Error('File patch has no path');
    }
    this.diffRowOffsetIndices.set(filePatchPath, {
      startBufferRow: filePatch.getStartRange().start.row,
      index
    });
    for (let hunkIndex = 0; hunkIndex < filePatch.getHunks().length; hunkIndex++) {
      const hunk = filePatch.getHunks()[hunkIndex];
      this.hunksByMarker.set(hunk.getMarker(), hunk);
      // Advance past the hunk body
      diffRow += hunk.bufferRowCount();
      index.insert({
        diffRow,
        offset: hunkIndex + 1
      });
      // Advance past the next hunk header
      diffRow++;
    }
  }
  adoptBuffer(nextPatchBuffer) {
    nextPatchBuffer.clearAllLayers();
    this.filePatchesByMarker.clear();
    this.hunksByMarker.clear();
    const markerMap = nextPatchBuffer.adopt(this.patchBuffer);
    for (const filePatch of this.getFilePatches()) {
      filePatch.updateMarkers(markerMap);
      this.filePatchesByMarker.set(filePatch.getMarker(), filePatch);
      for (const hunk of filePatch.getHunks()) {
        this.hunksByMarker.set(hunk.getMarker(), hunk);
      }
    }
    this.patchBuffer = nextPatchBuffer;
  }
  /**
   * Efficiently locate the {@link FilePatch} instances that contain at least
   * one row from a `Set`.
   */
  getFilePatchesContaining(rowSet) {
    const sortedRowSet = Array.from(rowSet);
    sortedRowSet.sort((a, b) => a - b);
    const filePatches = [];
    let lastFilePatch = null;
    for (const row of sortedRowSet) {
      // Because the rows are sorted, consecutive rows will almost certainly belong to the same patch, so we can save
      // many avoidable marker index lookups by comparing with the last.
      if (lastFilePatch && lastFilePatch.containsRow(row)) {
        continue;
      }
      lastFilePatch = this.getFilePatchAt(row);
      if (lastFilePatch) {
        filePatches.push(lastFilePatch);
      }
    }
    return filePatches;
  }
  anyPresent() {
    return this.patchBuffer !== null && this.filePatches.some(fp => fp.isPresent());
  }
  didAnyChangeExecutableMode() {
    for (const filePatch of this.getFilePatches()) {
      if (filePatch.didChangeExecutableMode()) {
        return true;
      }
    }
    return false;
  }
  anyHaveTypechange() {
    return this.getFilePatches().some(fp => fp.hasTypechange());
  }
  getMaxLineNumberWidth() {
    return this.getFilePatches().reduce((maxWidth, filePatch) => {
      const width = filePatch.getMaxLineNumberWidth();
      return maxWidth >= width ? maxWidth : width;
    }, 0);
  }
  spansMultipleFiles(rows) {
    let lastFilePatch = null;
    for (const row of rows) {
      if (lastFilePatch) {
        if (lastFilePatch.containsRow(row)) {
          continue;
        }
        return true;
      } else {
        lastFilePatch = this.getFilePatchAt(row);
      }
    }
    return false;
  }
  collapseFilePatch(filePatch) {
    const index = this.filePatches.indexOf(filePatch);
    this.filePatchesByMarker.delete(filePatch.getMarker());
    for (const hunk of filePatch.getHunks()) {
      this.hunksByMarker.delete(hunk.getMarker());
    }
    const before = this.getMarkersBefore(index);
    const after = this.getMarkersAfter(index);
    filePatch.triggerCollapseIn(this.patchBuffer, {
      before,
      after
    });
    this.filePatchesByMarker.set(filePatch.getMarker(), filePatch);
    // This hunk collection should be empty, but let's iterate anyway just in case filePatch was already collapsed
    /* istanbul ignore next */
    for (const hunk of filePatch.getHunks()) {
      this.hunksByMarker.set(hunk.getMarker(), hunk);
    }
  }
  expandFilePatch(filePatch) {
    const index = this.filePatches.indexOf(filePatch);
    this.filePatchesByMarker.delete(filePatch.getMarker());
    for (const hunk of filePatch.getHunks()) {
      this.hunksByMarker.delete(hunk.getMarker());
    }
    const before = this.getMarkersBefore(index);
    const after = this.getMarkersAfter(index);
    filePatch.triggerExpandIn(this.patchBuffer, {
      before,
      after
    });
    this.filePatchesByMarker.set(filePatch.getMarker(), filePatch);
    for (const hunk of filePatch.getHunks()) {
      this.hunksByMarker.set(hunk.getMarker(), hunk);
    }
    // if the patch was initially collapsed, we need to calculate
    // the diffRowOffsetIndices to calculate comment position.
    let filePatchPath = filePatch.getPath();
    if (!filePatchPath) throw new Error('FilePatch has no path');
    if (this.isDiffRowOffsetIndexEmpty(filePatchPath)) {
      this.populateDiffRowOffsetIndices(filePatch);
    }
  }
  getMarkersBefore(filePatchIndex) {
    const before = [];
    let beforeIndex = filePatchIndex - 1;
    while (beforeIndex >= 0) {
      const beforeFilePatch = this.filePatches[beforeIndex];
      before.push(...beforeFilePatch.getEndingMarkers());
      if (!beforeFilePatch.getMarker().getRange().isEmpty()) {
        break;
      }
      beforeIndex--;
    }
    return before;
  }
  getMarkersAfter(filePatchIndex) {
    const after = [];
    let afterIndex = filePatchIndex + 1;
    while (afterIndex < this.filePatches.length) {
      const afterFilePatch = this.filePatches[afterIndex];
      after.push(...afterFilePatch.getStartingMarkers());
      if (!afterFilePatch.getMarker().getRange().isEmpty()) {
        break;
      }
      afterIndex++;
    }
    return after;
  }
  getPreviewPatchBuffer(fileName, diffRow, maxRowCount) {
    const bufferRow = this.getBufferRowForDiffPosition(fileName, diffRow);
    if (bufferRow === null) {
      return new lib_models_patch_patchBuffer();
    }
    const filePatch = this.getFilePatchAt(bufferRow);
    if (!filePatch) {
      throw new Error('Missing file patch');
    }
    const filePatchIndex = this.filePatches.indexOf(filePatch);
    const hunk = this.getHunkAt(bufferRow);
    if (!hunk) {
      throw new Error('Missing hunk');
    }
    const previewStartRow = Math.max(bufferRow - maxRowCount + 1, hunk.getRange().start.row);
    const previewEndRow = bufferRow;
    const before = this.getMarkersBefore(filePatchIndex);
    const after = this.getMarkersAfter(filePatchIndex);
    const exclude = new Set([...before, ...after]);
    return this.patchBuffer.createSubBuffer([[previewStartRow, 0], [previewEndRow, Infinity]], {
      exclude
    }).patchBuffer;
  }
  /**
   * Construct an apply-able patch String.
   */
  toString() {
    return this.getFilePatches().map(fp => fp.toStringIn(this.getBuffer())).join('') + '\n';
  }
  /**
   * Construct a string of diagnostic information useful for debugging.
   */
  inspect() {
    let inspectString = '(MultiFilePatch';
    inspectString += ` filePatchesByMarker=(${Array.from(this.filePatchesByMarker.keys(), m => m.id).join(', ')})`;
    inspectString += ` hunksByMarker=(${Array.from(this.hunksByMarker.keys(), m => m.id).join(', ')})\n`;
    for (const filePatch of this.filePatches) {
      inspectString += filePatch.inspect({
        indent: 2
      });
    }
    inspectString += ')\n';
    return inspectString;
  }
  isEqual(other) {
    return this.toString() === other.toString();
  }
}

module.exports = MultiFilePatch;
