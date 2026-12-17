import "./CrmCompareTable.css";

export type CompareRow = { q: string; left: string; right: string };

/** №123: таблиця «Впровадження готової CRM / Власна система» — 4 питання клієнта. */
export const CrmCompareTable = ({ rows, leftTitle, rightTitle }: { rows: CompareRow[]; leftTitle: string; rightTitle: string }) => (
  <div className="pbct" role="table" aria-label={`${leftTitle} і ${rightTitle}`}>
    <div className="pbct-head" role="row">
      <span role="columnheader" />
      <span role="columnheader">{leftTitle}</span>
      <span role="columnheader">{rightTitle}</span>
    </div>
    {rows.map((r) => (
      <div className="pbct-row" role="row" key={r.q}>
        <h3 className="pbct-q" role="rowheader">{r.q}</h3>
        <p className="pbct-c" role="cell" data-label={leftTitle}>{r.left}</p>
        <p className="pbct-c" role="cell" data-label={rightTitle}>{r.right}</p>
      </div>
    ))}
  </div>
);
