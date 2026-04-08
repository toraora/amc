interface Props {
  total: number;
  current: number;
  answers: (string | null)[];
  onSelect: (index: number) => void;
}

export function QuestionNav({ total, current, answers, onSelect }: Props) {
  return (
    <div class="question-nav">
      {Array.from({ length: total }, (_, i) => {
        let cls = "nav-dot";
        if (i === current) cls += " nav-current";
        else if (answers[i] != null) cls += " nav-answered";
        return (
          <button key={i} class={cls} onClick={() => onSelect(i)}>
            {i + 1}
          </button>
        );
      })}
    </div>
  );
}
