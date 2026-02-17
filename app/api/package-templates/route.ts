import { NextRequest, NextResponse } from 'next/server';
import { db, isDbConnected} from '../database';
import { PackageTemplate } from '../types';

export async function GET() {
  try {
    const stmt = db().prepare('SELECT * FROM package_template ORDER BY name');
    const templates = stmt.all() as PackageTemplate[];
    return NextResponse.json(templates);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch package templates' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const { name, description, category }: Omit<PackageTemplate, 'ID'> = await request.json();
    
    const stmt = db().prepare(`
      INSERT INTO package_template (name, description, category, is_active) 
      VALUES (?, ?, ?, 1)
    `);
    const result = stmt.run(name, description, category);
    
    return NextResponse.json({ 
      ID: result.lastInsertRowid, 
      name, 
      description, 
      category, 
      is_active: 1 
    }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to create package template' }, { status: 500 });
  }
}
