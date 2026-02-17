import { NextRequest, NextResponse } from 'next/server';
import { db, isDbConnected } from '../database';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const templateId = searchParams.get('templateId');

    let query = `
      SELECT pi.*, pb.part_type, pb.order_number, pb.description 
      FROM package_items pi
      JOIN parts_base pb ON pi.part_base_id = pb.ID
      WHERE 1=1
    `;
    const params = [];

    if (templateId) {
      query += ' AND pi.package_template_id = ?';
      params.push(templateId);
    }

    query += ' ORDER BY pi.ID';

    console.log('[package-items] Query:', query, 'Params:', params);

    const stmt = db().prepare(query);
    const items = stmt.all(...params);

    return NextResponse.json(items);
  } catch (error) {
    console.error('[package-items] Error fetching items:', error);
    return NextResponse.json({ 
      error: 'Failed to fetch package items',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const { package_template_id, part_base_id, quantity, notes } = await request.json();

    console.log('[package-items] Creating item:', { package_template_id, part_base_id, quantity, notes });

    // Check if this combination already exists
    const checkStmt = db().prepare(`
      SELECT ID FROM package_items 
      WHERE package_template_id = ? AND part_base_id = ?
    `);
    const existing = checkStmt.get(package_template_id, part_base_id);

    if (existing) {
      // Update quantity instead of creating duplicate
      const updateStmt = db().prepare(`
        UPDATE package_items 
        SET quantity = quantity + ?, notes = ?
        WHERE ID = ?
      `);
      updateStmt.run(quantity, notes || null, existing.ID);

      return NextResponse.json({ 
        ID: existing.ID,
        message: 'Updated existing item quantity'
      });
    }

    // Create new item
    const stmt = db().prepare(`
      INSERT INTO package_items (package_template_id, part_base_id, quantity, notes) 
      VALUES (?, ?, ?, ?)
    `);
    const result = stmt.run(package_template_id, part_base_id, quantity, notes || null);

    return NextResponse.json({ 
      ID: result.lastInsertRowid,
      package_template_id,
      part_base_id,
      quantity,
      notes
    }, { status: 201 });
  } catch (error) {
    console.error('[package-items] Error creating item:', error);
    return NextResponse.json({ 
      error: 'Failed to create package item',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({ error: 'Item ID is required' }, { status: 400 });
    }

    const stmt = db().prepare('DELETE FROM package_items WHERE ID = ?');
    const result = stmt.run(id);

    if (result.changes === 0) {
      return NextResponse.json({ error: 'Item not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('[package-items] Error deleting item:', error);
    return NextResponse.json({ 
      error: 'Failed to delete package item',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}