import { IMPORT_FIELDS, type Columns, type Table } from "../../lib/gig-import";
import type { Messages } from "../../lib/messages";
import { fieldLabel } from "./import-row";
import Section from "./section";
import { LabelledSelect } from "./select";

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
    <Section title={labels.columnsTitle}>
      <p className="mb-5 leading-snug">{labels.columnsHint}</p>
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {tables.length > 1 && <LabelledSelect className="col-span-2 lg:col-span-4" label={labels.sheet} value={sheet} onChange={(event) => onSheetChange(Number(event.target.value))}>
          {tables.map(({ name }, index) => <option key={index} value={index}>{name}</option>)}
        </LabelledSelect>}
        {IMPORT_FIELDS.map((field) => <LabelledSelect key={field} label={fieldLabel(field, labels)} value={columns[field] ?? ""} onChange={(event) => onColumnsChange({ ...columns, [field]: event.target.value === "" ? null : Number(event.target.value) })}>
          <option value="">{labels.noColumn}</option>
          {headers.map((header, column) => <option key={column} value={column}>{describe(header, column)}</option>)}
        </LabelledSelect>)}
      </div>
    </Section>
  );
}
