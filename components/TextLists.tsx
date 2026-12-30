import type { TextList } from "@/data/portfolio";

interface TextListsProps {
  lists: TextList[];
}

export function TextLists({ lists }: TextListsProps) {
  return (
    <div className="lists">
      {lists.map((list) => (
        <section key={list.title}>
          <h3>{list.title}</h3>
          <ul>
            {list.items.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
