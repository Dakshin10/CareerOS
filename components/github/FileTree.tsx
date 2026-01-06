import { Folder, FileCode, File } from "lucide-react"

interface TreeNode {
    name: string;
    path: string;
    type: 'tree' | 'blob';
    children?: TreeNode[];
}

// Helper to build tree from flat list
export function buildTree(items: any[]): TreeNode[] {
    const root: TreeNode[] = [];
    const map: Record<string, TreeNode> = {};

    // Sort: directories first, then files
    items.sort((a, b) => {
        if (a.type === b.type) return a.path.localeCompare(b.path);
        return a.type === 'tree' ? -1 : 1;
    });

    items.forEach(item => {
        const parts = item.path.split('/');
        const name = parts.pop();
        const parentPath = parts.join('/');

        const node: TreeNode = {
            name: name || '',
            path: item.path,
            type: item.type,
            children: item.type === 'tree' ? [] : undefined
        };

        map[item.path] = node;

        if (parentPath === '') {
            root.push(node);
        } else if (map[parentPath]) {
            map[parentPath].children?.push(node);
        }
    });

    return root;
}

export function FileTree({ items }: { items: any[] }) {
    const tree = buildTree(items);

    const renderNode = (node: TreeNode, depth: number) => {
        const isFile = node.type === 'blob';
        const Icon = isFile ? FileCode : Folder;

        // Limit depth for MVP
        if (depth > 4) return null;

        return (
            <div key={node.path} className="ml-4 border-l border-border pl-2">
                <div className="flex items-center gap-2 py-1 text-sm text-muted-foreground hover:text-foreground">
                    <Icon className={`h-4 w-4 ${!isFile ? 'text-blue-500' : 'text-muted-foreground'}`} />
                    <span>{node.name}</span>
                </div>
                {node.children && node.children.map(child => renderNode(child, depth + 1))}
            </div>
        )
    };

    return (
        <div className="bg-card rounded-lg p-4 border border-border h-[500px] overflow-auto">
            <h3 className="text-sm font-bold text-foreground mb-4 sticky top-0 bg-card pb-2">Directory Structure</h3>
            {tree.map(node => renderNode(node, 0))}
        </div>
    )
}

