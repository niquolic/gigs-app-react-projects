import { IMPORT_FIELDS, type Columns, type Table } from "../../lib/gig-import";
import type { Messages } from "../../lib/messages";
import { fieldLabel } from "./import-row";
import { ACCOUNT_BOX, ACCOUNT_LABEL } from "./labelled-input";
import Panel from "./panel";
import Select from "./select";

type ImportColumnsProps = {
  tables: Table[];
  sheet: number;
  onSheetChange: (sheet: number) => void;
  columns: Columns;
  onColumnsChange: (columns: Columns) => void;
  labels: Messages;
};

const EXAMPLE_LENGTH = 24;

/** Sheet of the file, and column that holds each field. */
export default function ImportColumns({ tables, sheet, onSheetChange, columns, onColumnsChange, labels }: ImportColumnsProps) {
  const { headers, rows } = tables[sheet];
  // A first value helps when the file has no titles.
  const examples = headers.map((_, column) => rows.find(({ cells }) => cells[column])?.cells[column] ?? "");
  const describe = (header: string, column: number) => {
    const title = header === String(column + 1) ? `${labels.column} ${header}` : header;
    const example = examples[column].length > EXAMPLE_LENGTH ? `${examples[column].slice(0, EXAMPLE_LENGTH)}…` : examples[column];
    return example ? `${title} (${example})` : title;
  };

  return (
    <Panel title={labels.columnsTitle}>
      <p className="-mt-2 mb-4 text-sm text-slate-400">{labels.columnsHint}</p>
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {tables.length > 1 && <label className={`${ACCOUNT_LABEL} col-span-2 lg:col-span-4`}>{labels.sheet}
          <Select className={ACCOUNT_BOX} value={sheet} onChange={(event) => onSheetChange(Number(event.target.value))}>
            {tables.map(({ name }, index) => <option key={index} value={index}>{name}</option>)}
          </Select>
        </label>}
        {IMPORT_FIELDS.map((field) => <label className={`${ACCOUNT_LABEL} min-w-0`} key={field}>{fieldLabel(field, labels)}
          <Select className={ACCOUNT_BOX} value={columns[field] ?? ""} onChange={(event) => onColumnsChange({ ...columns, [field]: event.target.value === "" ? null : Number(event.target.value) })}>
            <option value="">{labels.noColumn}</option>
            {headers.map((header, column) => <option key={column} value={column}>{describe(header, column)}</option>)}
          </Select>
        </label>)}
      </div>
    </Panel>
  );
}
