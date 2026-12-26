/** Picks the stage for each panel. Table is a real HTML table, so its headers can stay in place. */
import type { Panel, TablePanel } from '../engine/types.ts'
import { ArrayStage, GridStage, TextStage } from './cells.tsx'
import { GraphStage, PlaneStage, TreeStage } from './nodes.tsx'
import { Scroller } from './Scroller.tsx'

function TableStage({ panel }: { panel: TablePanel }) {
  return (
    <Scroller label={panel.label}>
      <table>
        <thead>
          <tr>
            <th>{panel.corner}</th>
            {panel.columns.map((c) => (
              <th key={c} scope="col">
                {c}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {panel.rows.map((r) => (
            <tr key={r.head}>
              <th scope="row">{r.head}</th>
              {r.cells.map((c) => (
                <td key={c.id} data-tone={c.tone}>
                  {c.text}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </Scroller>
  )
}

function One({ panel }: { panel: Panel }) {
  switch (panel.kind) {
    case 'array':
      return <ArrayStage panel={panel} />
    case 'text':
      return <TextStage panel={panel} />
    case 'grid':
      return <GridStage panel={panel} />
    case 'graph':
      return <GraphStage panel={panel} />
    case 'tree':
      return <TreeStage panel={panel} />
    case 'plane':
      return <PlaneStage panel={panel} />
    case 'table':
      return <TableStage panel={panel} />
  }
}

/** Panels keep their order between steps, so the index is a stable key. */
export function Panels({ panels }: { panels: Panel[] }) {
  return (
    <div className="panels">
      {panels.map((p, i) => (
        <One key={i} panel={p} />
      ))}
    </div>
  )
}
