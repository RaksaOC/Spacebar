/* How a finished document looks: what is chosen beside it. */
export interface DocumentLook {
  as: string;
  page: string;
  land?: boolean;
  m: string;
  font: string;
  size: number;
  lh: number;
  own: boolean;
  color: string;
  cover: boolean;
  title: string;
  by: string;
  toc: boolean;
  brk: boolean;
  head: string;
  foot: string;
  mark: string;
  logo: { name: string; blob: Blob; url?: string }[];
  logoAt: string;
  css: string;
}
