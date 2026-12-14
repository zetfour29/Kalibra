'use client';

import { useCallback, useRef, useState, useEffect } from 'react';
import { Kanban, KanbanBoard as KanbanBoardPrimitive, KanbanOverlay } from '@/components/ui/kanban';
import { useTaskStore } from '../utils/store';
import { TaskColumn } from './board-column';
import { TaskCard } from './task-card';
import { createRestrictToContainer } from '../utils/restrict-to-container';

export function KanbanBoard() {
  const [mounted, setMounted] = useState(false);
  const { columns, setColumns } = useTaskStore();
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  // eslint-disable-next-line react-hooks/exhaustive-deps -- factory function, stable after mount
  const restrictToBoard = useCallback(
    createRestrictToContainer(() => containerRef.current),
    []
  );

  if (!mounted) {
    return (
      <div className='w-full overflow-x-auto rounded-md pb-4'>
        <div className='flex flex-col items-start gap-4 md:flex-row'>
          {['DITUGASKAN', 'DALAM_PERBAIKAN', 'MENUNGGU_PERSETUJUAN', 'SELESAI'].map((col) => (
            <div
              key={col}
              className='w-full shrink-0 md:w-[320px] rounded-md border bg-card p-3 shadow-xs space-y-3 min-h-[300px] opacity-60'
            >
              <div className='h-4 w-24 bg-muted rounded-sm' />
              <div className='h-16 bg-muted/40 rounded-sm' />
              <div className='h-16 bg-muted/40 rounded-sm' />
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div ref={containerRef}>
      <Kanban
        value={columns}
        onValueChange={setColumns}
        getItemValue={(item) => item.id}
        modifiers={[restrictToBoard]}
        autoScroll={false}
      >
        <div className='w-full overflow-x-auto rounded-md pb-4'>
          <KanbanBoardPrimitive className='flex flex-col items-start gap-4 md:flex-row'>
            {Object.entries(columns).map(([columnValue, tasks]) => (
              <TaskColumn key={columnValue} value={columnValue} tasks={tasks} />
            ))}
          </KanbanBoardPrimitive>
        </div>
        <KanbanOverlay>
          {({ value, variant }) => {
            if (variant === 'column') {
              const tasks = columns[value] ?? [];
              return <TaskColumn value={value} tasks={tasks} />;
            }

            const task = Object.values(columns)
              .flat()
              .find((task) => task.id === value);

            if (!task) return null;
            return <TaskCard task={task} />;
          }}
        </KanbanOverlay>
      </Kanban>
    </div>
  );
}
