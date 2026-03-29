import type { Plugin } from "unified";

declare module "remark-mark" {
  const remarkMark: Plugin;
  export default remarkMark;
}
