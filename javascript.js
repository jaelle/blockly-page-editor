Blockly.JavaScript['page_settings'] = function(block) {
  var code = '';
  var color = Blockly.JavaScript.valueToCode(block, 'page_color', Blockly.JavaScript.ORDER_ATOMIC);
  var background = Blockly.JavaScript.valueToCode(block, 'page_background', Blockly.JavaScript.ORDER_ATOMIC);
  var paragraph = Blockly.JavaScript.valueToCode(block, 'page_paragraph', Blockly.JavaScript.ORDER_ATOMIC);

  if (color) code += 'document.body.style.color = ' + color + ';\n';
  if (background) code += 'document.body.style.backgroundColor = ' + background + ';\n';
  if (paragraph) code += 'document.getElementById("description").textContent = ' + paragraph + ';\n';
  code += Blockly.JavaScript.statementToCode(block, 'page_header');
  return code;
};

Blockly.JavaScript['page_header'] = function(block) {
  var code = '';
  var text = Blockly.JavaScript.valueToCode(block, 'header_text', Blockly.JavaScript.ORDER_ATOMIC);
  var color = Blockly.JavaScript.valueToCode(block, 'page_color', Blockly.JavaScript.ORDER_ATOMIC);
  if (text) code += 'document.getElementById("header").textContent = ' + text + ';\n';
  if (color) code += 'document.getElementById("header").style.color = ' + color + ';\n';
  return code;
};

Blockly.JavaScript['page_text'] = function(block) {
  return [JSON.stringify(block.getFieldValue('page_text')), Blockly.JavaScript.ORDER_ATOMIC];
};

['blue', 'red', 'green', 'black', 'white'].forEach(function(name) {
  Blockly.JavaScript['color_' + name] = function(block) {
    return [JSON.stringify(block.getFieldValue(name)), Blockly.JavaScript.ORDER_ATOMIC];
  };
});
