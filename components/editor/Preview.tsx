import { Code } from "bright";
import { MDXRemote } from "next-mdx-remote/rsc";
import remarkGfm from "remark-gfm";

Code.theme = {
  light: "github-light",
  dark: "github-dark",
  lightSelector: "html.light",
};

export const Preview = ({ content }: { content: string }) => (
  <section className="markdown prose grid break-words">
    <MDXRemote
      source={content}
      options={{
        mdxOptions: {
          // Users write this content. As MDX, it could run JavaScript on the
          // server, and a single "{" or "<" could break the page.
          format: "md",
          remarkPlugins: [remarkGfm],
        },
      }}
      components={{
        pre: (props) => (
          <Code
            {...props}
            lineNumbers
            className="shadow-light-200 dark:shadow-dark-200"
          />
        ),
      }}
    />
  </section>
);
