/* Task pages and spreadsheets are kept as records. Every field has a time of its own and the later one counts, so two people never write over each other. */
export type FieldValue = string | number | boolean | null | undefined | FieldValue[] | { [k: string]: FieldValue };

/** Whether a field may hold a value: gives what is kept, or undefined when it may not. */
export type FieldCheck = (v: unknown) => FieldValue;

/** k: what kind of record; f: its fields; s: when each field was written. */
export interface StampedRecord<F = Record<string, FieldValue>> { k: string; f: F; s: Record<string, number> }
export type StampedRecords<F = Record<string, FieldValue>> = Record<string, StampedRecord<F>>;
/** Which one is opened: my own by its id, or someone's by the code of its link. */
export interface BoardRef { id?: string; share?: string }
