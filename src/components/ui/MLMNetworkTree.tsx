import { useState, useMemo } from 'react'
import { ChevronDown, ChevronRight, Users, ShoppingBag, Sparkles } from 'lucide-react'
import type { MLMTreeNode } from '../../types'
import { TierBadge } from '../tier/TierBadge'

const LEVEL_STYLES = [
  'bg-gradient-to-r from-orange-50 via-amber-50 to-emerald-50 border-orange-200',
  'bg-white border-emerald-200',
  'bg-white border-cyan-200',
  'bg-white border-violet-200',
  'bg-white border-slate-200',
]

function countDescendants(node: MLMTreeNode): number {
  return (node.children || []).reduce((acc, c) => acc + 1 + countDescendants(c), 0)
}

function TreeNode({
  node,
  depth = 0,
  isLast = false,
}: {
  node: MLMTreeNode
  depth?: number
  isLast?: boolean
}) {
  const [expanded, setExpanded] = useState(depth < 3)
  const hasChildren = (node.children?.length || 0) > 0
  const totalDescendants = useMemo(() => countDescendants(node), [node])
  const cardCls = LEVEL_STYLES[Math.min(node.level, LEVEL_STYLES.length - 1)]

  return (
    <div className={`relative ${depth > 0 ? 'ml-6' : ''}`}>
      {depth > 0 && (
        <>
          <div
            className="absolute left-[-16px] top-0 w-0.5 bg-orange-200/80"
            style={{ height: isLast ? 26 : '100%' }}
          />
          <div className="absolute left-[-16px] top-[26px] h-0.5 w-4 bg-orange-200/80" />
        </>
      )}

      <div className={`mb-2.5 rounded-2xl border-2 p-3.5 shadow-sm transition hover:border-[#FF5A36] ${cardCls}`}>
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-[#FF5A36] to-[#FFB800] text-white font-black text-sm flex items-center justify-center shrink-0">
              {(node.firstName?.[0] || 'A').toUpperCase()}
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <p className="text-sm font-extrabold text-slate-900 truncate">
                  {node.firstName} {node.lastName}
                </p>
                <TierBadge rank={node.memberRank} size="xs" />
                <span className="px-2 py-0.5 rounded-full bg-orange-100 text-[#E84420] text-[10px] font-black">
                  {node.level === 0 ? 'YOU' : `L${node.level}`}
                </span>
              </div>
              <p className="text-[11px] text-slate-500 truncate mt-0.5">
                {node.memberCode ? `${node.memberCode} • ` : ''}
                <span className="font-mono font-bold text-[#FF5A36]">{node.referralCode}</span> • {node.email}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {node.totalSpend && node.totalSpend > 0 ? (
              <div className="text-right">
                <p className="text-[10px] font-bold text-slate-400 flex items-center gap-1 justify-end">
                  <ShoppingBag className="w-3 h-3" /> Spend
                </p>
                <p className="text-xs font-black text-[#00A37B]">RM {node.totalSpend.toFixed(2)}</p>
              </div>
            ) : null}
            {totalDescendants > 0 && (
              <div className="text-right">
                <p className="text-[10px] font-bold text-slate-400 flex items-center gap-1 justify-end">
                  <Users className="w-3 h-3" /> Circle
                </p>
                <p className="text-xs font-black text-slate-800">{totalDescendants}</p>
              </div>
            )}
            {hasChildren && (
              <button
                type="button"
                onClick={() => setExpanded(!expanded)}
                className="p-1.5 rounded-xl bg-orange-50 text-[#FF5A36] hover:bg-orange-100 transition"
                aria-label="Toggle children"
              >
                {expanded ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
              </button>
            )}
          </div>
        </div>
      </div>

      {hasChildren && expanded && (
        <div>
          {node.children.map((child, idx) => (
            <TreeNode
              key={child.userId}
              node={child}
              depth={depth + 1}
              isLast={idx === node.children.length - 1}
            />
          ))}
        </div>
      )}
    </div>
  )
}

export function MLMNetworkTree({ root }: { root: MLMTreeNode }) {
  if (!root) {
    return (
      <div className="text-center py-10 text-slate-400 text-sm">
        <Sparkles className="w-8 h-8 mx-auto mb-2 text-orange-300" />
        No circle members yet.
      </div>
    )
  }
  return (
    <div className="space-y-2">
      <TreeNode node={root} depth={0} />
    </div>
  )
}
