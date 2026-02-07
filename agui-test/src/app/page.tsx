"use client";

import {
  useDefaultTool,
  useFrontendTool,
  useRenderToolCall,
  useHumanInTheLoop,
} from "@copilotkit/react-core";
import { CopilotKitCSSProperties, CopilotSidebar } from "@copilotkit/react-ui";
import { useState } from "react";
import { DefaultToolComponent } from "@/components/default-tool-ui";
import { WeatherCard } from "@/components/weather";

interface Task {
  id: string;
  title: string;
  description: string;
  deadline: string;
  createdAt: Date;
}

export default function CopilotKitPage() {
  const [themeColor, setThemeColor] = useState("#6366f1");

  // 🪁 Frontend Actions: https://docs.copilotkit.ai/guides/frontend-actions
  useFrontendTool({
    name: "set_theme_color",
    parameters: [
      {
        name: "theme_color",
        description: "The theme color to set. Make sure to pick nice colors.",
        required: true,
      },
    ],
    handler({ theme_color }) {
      setThemeColor(theme_color);
    },
  });

  return (
    <main
      style={
        { "--copilot-kit-primary-color": themeColor } as CopilotKitCSSProperties
      }
    >
      <CopilotSidebar
        clickOutsideToClose={false}
        defaultOpen={true}
        // Adds an initial message to the chat
        labels={{
          title: "Popup Assistant",
          initial: "👋 Hi, there! You're chatting with an Agno agent.",
        }}
        // Suggestions for guiding users
        suggestions={[
          {
            title: "Generative UI",
            message: "What's the weather in San Francisco?",
          },
          {
            title: "Frontend Tools",
            message: "Set the theme to green.",
          },
          {
            title: "Default Tool Rendering",
            message: "What's the latest price of Apple stock?",
          },
          {
            title: "Writing Agent State",
            message: "Add a proverb about AI.",
          },
          {
            title: "Task Creation",
            message: "Create a task to review the code by Friday.",
          },
        ]}
      >
        {/* Wrapping your content in the sidebar pushes it to the side*/}
        <YourMainContent themeColor={themeColor} />
      </CopilotSidebar>
    </main>
  );
}

function YourMainContent({ themeColor }: { themeColor: string }) {
  const [state, setState] = useState<{ proverbs: string[] }>({
    proverbs: [
      "CopilotKit may be new, but its the best thing since sliced bread.",
    ],
  });
  const [tasks, setTasks] = useState<Task[]>([]);

  // 🪁 Frontend Actions: https://docs.copilotkit.ai/agno/frontend-tools
  useFrontendTool({
    name: "add_proverb",
    parameters: [
      {
        name: "proverb",
        description: "The proverb to add. Make it witty, short and concise.",
        required: true,
      },
    ],
    handler: ({ proverb }) => {
      setState({
        ...state,
        proverbs: [...state.proverbs, proverb],
      });
    },
  });

  //🪁 Generative UI: https://docs.copilotkit.ai/agno/generative-ui/backend-tools
  useRenderToolCall(
    {
      name: "get_weather",
      parameters: [
        {
          name: "location",
          description: "The location to get the weather for.",
          required: true,
        },
      ],
      render: (props) => <WeatherCard themeColor={themeColor} {...props} />,
    },
    [themeColor],
  );

  //🪁 Default Generative UI: https://docs.copilotkit.ai/agno/generative-ui/backend-tools
  useDefaultTool(
    {
      render: (props) => (
        <DefaultToolComponent themeColor={themeColor} {...props} />
      ),
    },
    [themeColor],
  );

  //🪁 Human-in-the-Loop: Task creation with editable form
  useHumanInTheLoop({
    name: "create_task",
    description:
      "Create a new task. Shows a form for the user to review and edit the title, description, and deadline before creating.",
    parameters: [
      {
        name: "title",
        type: "string",
        description: "The title of the task",
        required: true,
      },
      {
        name: "description",
        type: "string",
        description: "A detailed description of the task",
        required: true,
      },
      {
        name: "deadline",
        type: "string",
        description: "The deadline for the task",
        required: true,
      },
    ],
    render: ({ args, status, respond }) => {
      // Component to handle form state internally
      const CreateTaskForm = ({
        initialTitle,
        initialDescription,
        initialDeadline,
        onConfirm,
        onCancel,
      }: Readonly<{
        initialTitle: string;
        initialDescription: string;
        initialDeadline: string;
        onConfirm: (task: {
          title: string;
          description: string;
          deadline: string;
        }) => void;
        onCancel: () => void;
      }>) => {
        const [editedTask, setEditedTask] = useState({
          title: initialTitle,
          description: initialDescription,
          deadline: initialDeadline,
        });

        return (
          <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600 shadow-lg p-4 rounded-xl mt-4 mb-4 max-w-md">
            <h3 className="text-gray-900 dark:text-white font-bold mb-4">
              📝 Criar Nova Tarefa
            </h3>
            <p className="text-gray-600 dark:text-gray-300 text-sm mb-4">
              Revise e edite os campos se necessário:
            </p>

            <div className="space-y-3">
              <div>
                <label
                  htmlFor="task-title"
                  className="text-gray-700 dark:text-gray-200 text-sm font-medium block mb-1"
                >
                  Título
                </label>
                <input
                  id="task-title"
                  type="text"
                  value={editedTask.title}
                  onChange={(e) =>
                    setEditedTask({ ...editedTask, title: e.target.value })
                  }
                  className="w-full p-2 rounded bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white border border-gray-300 dark:border-gray-600 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label
                  htmlFor="task-description"
                  className="text-gray-700 dark:text-gray-200 text-sm font-medium block mb-1"
                >
                  Descrição
                </label>
                <textarea
                  id="task-description"
                  value={editedTask.description}
                  onChange={(e) =>
                    setEditedTask({
                      ...editedTask,
                      description: e.target.value,
                    })
                  }
                  className="w-full p-2 rounded bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white border border-gray-300 dark:border-gray-600 min-h-[80px] focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label
                  htmlFor="task-deadline"
                  className="text-gray-700 dark:text-gray-200 text-sm font-medium block mb-1"
                >
                  Deadline
                </label>
                <input
                  id="task-deadline"
                  type="text"
                  value={editedTask.deadline}
                  onChange={(e) =>
                    setEditedTask({ ...editedTask, deadline: e.target.value })
                  }
                  className="w-full p-2 rounded bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white border border-gray-300 dark:border-gray-600 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            </div>

            <div className="flex gap-2 mt-4">
              <button
                onClick={() => onConfirm(editedTask)}
                className="flex-1 bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded transition-colors"
              >
                ✓ Criar Tarefa
              </button>
              <button
                onClick={onCancel}
                className="flex-1 bg-gray-500 hover:bg-gray-600 text-white px-4 py-2 rounded transition-colors"
              >
                ✗ Cancelar
              </button>
            </div>
          </div>
        );
      };

      if (status === "executing" && respond) {
        return (
          <CreateTaskForm
            initialTitle={args.title || ""}
            initialDescription={args.description || ""}
            initialDeadline={args.deadline || ""}
            onConfirm={(editedTask) => {
              // Add task to state
              const newTask: Task = {
                id: Date.now().toString(),
                title: editedTask.title,
                description: editedTask.description,
                deadline: editedTask.deadline,
                createdAt: new Date(),
              };
              setTasks((prev) => [...prev, newTask]);
              // Respond to agent
              respond({ ...editedTask, confirmed: true });
            }}
            onCancel={() => {
              respond({ confirmed: false });
            }}
          />
        );
      }

      if (status === "complete") {
        return (
          <div className="p-2 text-sm text-green-700 dark:text-green-400 bg-green-50 dark:bg-green-900/30 rounded-lg mt-2">
            ✓ Tarefa criada com sucesso
          </div>
        );
      }

      return <></>;
    },
  });

  return (
    <div
      style={{ backgroundColor: themeColor }}
      className="min-h-screen flex justify-center items-start py-8 flex-col transition-colors duration-300 overflow-y-auto"
    >
      <div className="bg-white/20 backdrop-blur-md p-8 rounded-2xl shadow-xl max-w-2xl w-full mx-auto">
        {/* Tasks Section */}
        <h1 className="text-4xl font-bold text-white mb-2 text-center">
          Tasks
        </h1>
        <p className="text-gray-200 text-center italic mb-6">
          Manage your tasks created with AI assistance 📋
        </p>
        <hr className="border-white/20 my-6" />
        <div className="flex flex-col gap-3 mb-8">
          {tasks.length > 0 ? (
            tasks.map((task) => (
              <div
                key={task.id}
                className="bg-white/15 p-4 rounded-xl text-white relative group hover:bg-white/20 transition-all"
              >
                <h3 className="font-bold text-lg mb-2">{task.title}</h3>
                <p className="text-white/90 mb-2">{task.description}</p>
                <div className="flex items-center justify-between mt-3 pt-3 border-t border-white/20">
                  <span className="text-white/70 text-sm">
                    📅 Deadline: {task.deadline}
                  </span>
                  <span className="text-white/50 text-xs">
                    {task.createdAt.toLocaleDateString()}
                  </span>
                </div>
                <button
                  onClick={() =>
                    setTasks(tasks.filter((t) => t.id !== task.id))
                  }
                  className="absolute right-3 top-3 opacity-0 group-hover:opacity-100 transition-opacity
                    bg-red-500 hover:bg-red-600 text-white rounded-full h-6 w-6 flex items-center justify-center"
                >
                  ✕
                </button>
              </div>
            ))
          ) : (
            <p className="text-center text-white/80 italic my-8">
              No tasks yet. Ask the assistant to create one!
            </p>
          )}
        </div>

        {/* Proverbs Section */}
        <h2 className="text-3xl font-bold text-white mb-2 text-center">
          Proverbs
        </h2>
        <p className="text-gray-200 text-center italic mb-6">
          This is a demonstrative page, but it could be anything you want! 🪁
        </p>
        <hr className="border-white/20 my-6" />
        <div className="flex flex-col gap-3">
          {state.proverbs?.map((proverb, index) => (
            <div
              key={`proverb-${index}-${proverb.slice(0, 10)}`}
              className="bg-white/15 p-4 rounded-xl text-white relative group hover:bg-white/20 transition-all"
            >
              <p className="pr-8">{proverb}</p>
              <button
                onClick={() =>
                  setState({
                    ...state,
                    proverbs: state.proverbs?.filter((_, i) => i !== index),
                  })
                }
                className="absolute right-3 top-3 opacity-0 group-hover:opacity-100 transition-opacity
                  bg-red-500 hover:bg-red-600 text-white rounded-full h-6 w-6 flex items-center justify-center"
              >
                ✕
              </button>
            </div>
          ))}
        </div>
        {state.proverbs?.length === 0 && (
          <p className="text-center text-white/80 italic my-8">
            No proverbs yet. Ask the assistant to add some!
          </p>
        )}
      </div>
    </div>
  );
}
