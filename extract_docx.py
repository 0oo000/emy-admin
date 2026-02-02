#!/usr/bin/env python3
# -*- coding: utf-8 -*-

import sys
import os

try:
    from docx import Document
    
    # Try to read the Word document
    doc_path = "Emby 管理系统 - 综合需求规格说明书（SRS）-20250825.docx"
    
    if not os.path.exists(doc_path):
        print(f"Error: File {doc_path} not found")
        sys.exit(1)
    
    doc = Document(doc_path)
    
    # Extract all text from paragraphs
    full_text = []
    for paragraph in doc.paragraphs:
        if paragraph.text.strip():
            full_text.append(paragraph.text)
    
    # Extract text from tables
    for table in doc.tables:
        for row in table.rows:
            for cell in row.cells:
                if cell.text.strip():
                    full_text.append(cell.text)
    
    # Save to file
    with open("requirements_extracted.txt", "w", encoding="utf-8") as f:
        f.write("\n".join(full_text))
    
    print("Successfully extracted text to requirements_extracted.txt")
    print(f"Extracted {len(full_text)} text blocks")
    
except ImportError:
    print("Error: python-docx library not installed. Please install it with: pip install python-docx")
except Exception as e:
    print(f"Error: {str(e)}")
