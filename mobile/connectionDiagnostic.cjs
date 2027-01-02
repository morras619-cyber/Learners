// Safe display-only diagnostic; never include addresses, tokens, keys or response bodies.
function connectionDiagnostic(error) {
  const code=typeof error?.message==="string"?error.message:"";
  const status=Number.isInteger(error?.status)&&error.status>=100&&error.status<=599?error.status:null;
  if(code==="invalid_preview_origin")return "Invalid preview address (use the HTTPS Vercel origin only).";
  if(code==="invalid_preview_key")return "Bypass key is missing or contains whitespace.";
  if(code==="timeout")return "The preview server did not respond within 15 seconds.";
  if(code==="network_error")return "Network request failed before the app could read a response.";
  if(code==="unexpected_redirect")return "The preview server redirected the request. Check deployment protection.";
  if(status===401||status===403)return "Preview access refused (HTTP "+status+"). Check the Vercel deployment and bypass key.";
  if(status===404)return "Preview API not found (HTTP 404). Check the integration deployment address.";
  if(status===429)return "Preview server rate limited the request (HTTP 429).";
  if(status>=500)return "Preview server error (HTTP "+status+"). Check the backend deployment logs.";
  if(code==="invalid_response")return "The server did not return application JSON"+(status?" (HTTP "+status+")":"")+".";
  return "Connection could not be verified"+(status?" (HTTP "+status+")":"")+".";
}
module.exports={connectionDiagnostic};
