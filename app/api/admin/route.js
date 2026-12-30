import {NextResponse} from 'next/server';import {listSubmissions,updateStatus,deleteSubmission} from '@/lib/db';
function auth(req){const p=process.env.ADMIN_PASSWORD;return p&&req.headers.get('x-admin-password')===p;}
export async function GET(req){if(!auth(req))return NextResponse.json({error:'Unauthorized'},{status:401});return NextResponse.json({rows:await listSubmissions()});}
export async function PATCH(req){if(!auth(req))return NextResponse.json({error:'Unauthorized'},{status:401});const {id,status}=await req.json();if(!['new','reviewed','contacted','archived'].includes(status))return NextResponse.json({error:'Bad status'},{status:422});await updateStatus(id,status);return NextResponse.json({ok:true});}
export async function DELETE(req){if(!auth(req))return NextResponse.json({error:'Unauthorized'},{status:401});const {id}=await req.json();await deleteSubmission(id);return NextResponse.json({ok:true});}
