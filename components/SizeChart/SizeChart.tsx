import type { SizeChartRow } from "@/types/dress";
import css from "./SizeChart.module.css";

type Props = {
  rows: SizeChartRow[];
};

export default function SizeChart({ rows }: Props) {
  return (
    <table className={css.table}>
      <caption className={css.caption}>Таблиця розмірів, см</caption>

      <thead>
        <tr>
          <th scope="col">Розмір</th>
          <th scope="col">Груди</th>
          <th scope="col">Талія</th>
          <th scope="col">Стегна</th>
        </tr>
      </thead>

      <tbody>
        {rows.map((row) => (
          <tr key={row.size}>
            <th scope="row">{row.size}</th>
            <td>{row.bust}</td>
            <td>{row.waist}</td>
            <td>{row.hips}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
