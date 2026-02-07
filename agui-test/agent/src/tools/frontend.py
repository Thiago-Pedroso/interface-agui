from agno.tools import tool


@tool(external_execution=True)
def set_theme_color(theme_color: str):
    """
    Change the theme color of the chat.

    Args:
        background: str: The background color to change to.
    """


@tool(external_execution=True)
def add_proverb(proverb: str):
    """
    Add a proverb to the chat.

    Args:
        proverb: str: The proverb to add to the chat.
    """


@tool(external_execution=True)
def create_task(title: str, description: str, deadline: str):
    """
    Create a new task with the given details.
    This tool will show a form for the user to review and edit the fields before creating the task.

    Args:
        title: str: The title of the task
        description: str: A detailed description of what needs to be done
        deadline: str: The deadline for the task (e.g., "2026-02-10" or "Next Friday")
    """
