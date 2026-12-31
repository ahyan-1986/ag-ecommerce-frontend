import { useState, useMemo } from 'react'
import { ChevronDown, ChevronRight, Users, ShoppingBag, Sparkles, ArrowUp, GitBranch, Crosshair } from 'lucide-react'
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
  allowAdminNav = false,
  onSelectNode,
}: {
  node: MLMTreeNode
  depth?: number
  isLast?: boolean
  allowAdminNav?: boolean
  onSelectNode?: (userId: string) => void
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
                  {node.level === 0 ? (allowAdminNav ? 'FOCUS' : 'YOU') : `L${node.level}`}
                </span>
              </div>
              <p className="text-[11px] text-slate-500 truncate mt-0.5">
                {node.memberCode ? `${node.memberCode} • ` : ''}
                <span className="font-mono font-bold text-[#FF5A36]">{node.referralCode}</span> • {node.email}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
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
                  <Users className="w-3 h-3" /> Network
                </p>
                <p className="text-xs font-black text-slate-800">{totalDescendants}</p>
              </div>
            )}
            {allowAdminNav && onSelectNode && depth > 0 && (
              <button
                type="button"
                onClick={() => onSelectNode(node.userId)}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-amber-50 text-amber-800 border border-amber-200 hover:bg-amber-100 text-[10px] font-extrabold transition"
                title="Focus tree on this member"
              >
                <Crosshair className="w-3 h-3" /> Focus
              </button>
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
              allowAdminNav={allowAdminNav}
              onSelectNode={onSelectNode}
            />
          ))}
        </div>
      )}
    </div>
  )
}

export function MLMNetworkTree({
  root,
  allowAdminNav = false,
  onSelectNode,
}: {
  root: MLMTreeNode
  allowAdminNav?: boolean
  onSelectNode?: (userId: string) => void
}) {
  if (!root) {
    return (
      <div className="text-center py-10 text-slate-400 text-sm">
        <Sparkles className="w-8 h-8 mx-auto mb-2 text-orange-300" />
        No network members yet.
      </div>
    )
  }

  const uplines = allowAdminNav ? root.uplineChain || [] : []
  const directParent = uplines.length > 0 ? uplines[uplines.length - 1] : null
  const topRoot = uplines.length > 0 ? uplines[0] : null

  return (
    <div className="space-y-3">
      {/* Admin-only Upline Navigation Bar (Climb up until Company Root) */}
      {allowAdminNav && onSelectNode && (
        <div className="rounded-2xl bg-gradient-to-r from-orange-50/90 via-amber-50/70 to-emerald-50/70 border border-orange-200 p-3.5 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-[11px] font-extrabold text-slate-700 flex items-center gap-1.5">
              <GitBranch className="w-3.5 h-3.5 text-[#FF5A36]" />
              {uplines.length > 0 ? 'Admin Upline Path (Click any upline to climb up)' : 'Currently at Top Root'}
            </span>
            <div className="flex items-center gap-2">
              {directParent && (
                <button
                  type="button"
                  onClick={() => onSelectNode(directParent.userId)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#FF5A36] text-white text-xs font-extrabold hover:bg-[#E84420] transition shadow-sm"
                >
                  <ArrowUp className="w-3.5 h-3.5" /> View Upline ({directParent.firstName})
                </button>
              )}
              {topRoot && uplines.length > 1 && (
                <button
                  type="button"
                  onClick={() => onSelectNode(topRoot.userId)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-white text-[#FF5A36] border border-orange-200 text-xs font-extrabold hover:bg-orange-50 transition"
                >
                  Jump to Root ({topRoot.firstName})
                </button>
              )}
            </div>
          </div>

          {uplines.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
              {uplines.map((up, idx) => (
                <div key={up.userId} className="inline-flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => onSelectNode(up.userId)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white border border-orange-200 hover:border-[#FF5A36] text-slate-700 hover:text-[#FF5A36] font-bold transition"
                  >
                    <span>{idx === 0 ? 'Root: ' : ''}{up.firstName} {up.lastName}</span>
                    <span className="font-mono text-[10px] text-slate-400">({up.memberCode || up.memberRank})</span>
                  </button>
                  <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
                </div>
              ))}
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#FF5A36] text-white font-extrabold">
                {root.firstName} {root.lastName} ({root.memberCode || root.memberRank})
              </span>
            </div>
          )}
        </div>
      )}

      <TreeNode node={root} depth={0} allowAdminNav={allowAdminNav} onSelectNode={onSelectNode} />
    </div>
  )
}
