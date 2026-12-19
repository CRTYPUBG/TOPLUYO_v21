const Input = {};


Input.toggleVisibility = function(input) {
  if (input.type === 'password') {
    input.type = 'text';
  } else {
    input.type = 'password';
  }
}

Input.copyToClipboard = function(input) {
  input.select();
  input.setSelectionRange(0, 99999);
  navigator.clipboard.writeText(input.value).then(() => {
    documenter.alert.success(Lang("copied"));
  });
}