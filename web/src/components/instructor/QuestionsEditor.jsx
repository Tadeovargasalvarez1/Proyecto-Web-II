// Preguntas de un cuestionario (RF-14): listar, agregar, editar y eliminar.
import { useState } from 'react';
import QuestionForm from './QuestionForm.jsx';
import { useAction } from '../../hooks/useAction.js';
import { addQuestion, deleteQuestion, updateQuestion } from '../../services/editor.service.js';

export default function QuestionsEditor({ lesson, onChange }) {
  const [editingId, setEditingId] = useState(null);
  const { run, error } = useAction();

  const save = async (action) => {
    await action();
    setEditingId(null);
    await onChange();
  };

  return (
    <div className="space-y-3">
      <h4 className="font-semibold text-slate-800">Preguntas ({lesson.questions.length})</h4>
      {error && <p role="alert" className="text-sm text-rose-600">{error}</p>}

      <ol className="space-y-2">
        {lesson.questions.map((question, index) => (
          <li key={question.id}>
            {editingId === question.id ? (
              <QuestionForm question={question} onSubmit={(form) => save(() => updateQuestion(question.id, form))} onCancel={() => setEditingId(null)} />
            ) : (
              <div className="flex flex-wrap items-start justify-between gap-2 rounded-xl bg-white p-3 ring-1 ring-slate-200">
                <div>
                  <p className="font-medium">{index + 1}. {question.statement}</p>
                  <p className="text-sm text-slate-500">
                    {question.options.map((option, i) => (i === question.correctIndex ? `✔ ${option}` : option)).join(' · ')}
                  </p>
                </div>
                <div className="flex gap-3 text-sm">
                  <button type="button" className="text-brand-600 hover:underline" onClick={() => setEditingId(question.id)}>Editar</button>
                  <button type="button" className="text-rose-600 hover:underline"
                    onClick={() => window.confirm('¿Eliminar esta pregunta?') && run(() => save(() => deleteQuestion(question.id)))}>
                    Eliminar
                  </button>
                </div>
              </div>
            )}
          </li>
        ))}
      </ol>

      <QuestionForm onSubmit={(form) => save(() => addQuestion(lesson.id, form))} />
    </div>
  );
}
