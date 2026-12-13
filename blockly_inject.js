window.blockly_loaded = function(blockly) {
  window.Blockly = blockly;
  document.getElementById('button_run').disabled = false;
  document.getElementById('editor_status').textContent = '';
};

window.run_code = function() {
  var status = document.getElementById('editor_status');
  if (!window.Blockly) {
    status.textContent = 'The editor is still loading. Please try again in a moment.';
    return;
  }
  try {
    var code = window.Blockly.JavaScript.workspaceToCode(window.Blockly.mainWorkspace);
    eval(code);
    status.textContent = 'Page updated.';
  } catch (error) {
    status.textContent = 'The blocks could not run. Check their connections and try again.';
    console.error(error);
  }
};
