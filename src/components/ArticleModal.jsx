const removeEditorName = (nameToRemove) => {
    if (
      isEditorRole &&
      nameToRemove.trim().toLowerCase() ===
        currentUser?.name?.trim().toLowerCase()
    ) {
      setEditorWarning(
        "Anda tidak dapat menghapus nama Anda sendiri dari artikel yang sedang Anda tangani."
      );
      return;
    }

    const updated = form.editors.filter((ed) => ed !== nameToRemove);
    setForm((prev) => ({
      ...prev,
      editors: updated,
      editorName: updated.join(", "),
    }));
  };
