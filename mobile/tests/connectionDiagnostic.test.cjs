const {test}=require("node:test");const assert=require("node:assert/strict");const {connectionDiagnostic:d}=require("../connectionDiagnostic.cjs");
test("preview connection diagnostics distinguish protection, endpoint, backend and transport errors without secrets",()=>{
 assert.match(d({message:"invalid_response",status:401}),/HTTP 401/);
 assert.match(d({message:"invalid_response",status:403}),/HTTP 403/);
 assert.match(d({message:"not_found",status:404}),/API not found/);
 assert.match(d({message:"request_failed",status:500}),/server error/);
 assert.match(d({message:"timeout"}),/15 seconds/);
 assert.match(d({message:"unexpected_redirect"}),/redirected/);
 assert.doesNotMatch(d({message:"secret-key-or-token",status:502}),/secret-key-or-token/);
});