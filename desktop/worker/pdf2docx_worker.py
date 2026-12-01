"""Standalone CLI worker for high-fidelity local PDF -> DOCX conversion using pdf2docx."""

import os
import sys


def main() -> int:
    if len(sys.argv) < 3:
        sys.stderr.write("Uso: pdf2docx-worker <input.pdf> <output.docx>\n")
        return 2

    input_pdf = os.path.abspath(sys.argv[1])
    output_docx = os.path.abspath(sys.argv[2])

    if not os.path.isfile(input_pdf):
        sys.stderr.write(f"No se encontró el archivo PDF de entrada: {input_pdf}\n")
        return 3

    try:
        from pdf2docx import Converter

        os.makedirs(os.path.dirname(output_docx), exist_ok=True)
        cv = Converter(input_pdf)
        try:
            cv.convert(output_docx)
        finally:
            cv.close()

        if not os.path.isfile(output_docx) or os.path.getsize(output_docx) == 0:
            sys.stderr.write("El conversor no generó un archivo .docx válido.\n")
            return 4

        return 0
    except Exception as exc:
        sys.stderr.write(f"Error en pdf2docx: {exc}\n")
        return 1


if __name__ == "__main__":
    raise SystemExit(main())
