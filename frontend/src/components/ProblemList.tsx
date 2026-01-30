// src/components/ProblemList.tsx
import React from 'react';
import { Problem } from '../data/problems';

interface ProblemListProps {
  problems: Problem[];
  selectedId: number;
  onSelect: (id: number) => void;
}

const ProblemList: React.FC<ProblemListProps> = ({ problems, selectedId, onSelect }) => {
  return (
    <div className="problem-list">
      {problems.map((p) => (
        <div
          key={p.id}
          className={`problem-item ${p.id === selectedId ? 'active' : ''}`}
          onClick={() => onSelect(p.id)}
          style={{
            padding: '10px',
            cursor: 'pointer',
            backgroundColor: p.id === selectedId ? '#333' : 'transparent',
            color: p.id === selectedId ? 'white' : 'black',
            borderBottom: '1px solid #eee'
          }}
        >
          {p.title}
        </div>
      ))}
    </div>
  );
};

export default ProblemList;