import postcss from 'postcss';
import ts from 'typescript';

/** A sheet a component injects itself is marked where it is written: `/* css *\/ `...``. */
const isMarkedCss = (node, code) =>
  (ts.isNoSubstitutionTemplateLiteral(node) || ts.isStringLiteral(node)) &&
  /\/\*\s*css\s*\*\/\s*$/.test(code.slice(node.pos, node.getStart()));

/**
 * A stylelint syntax for the CSS a component writes inline (`styles:` in its decorator, or a string
 * marked as CSS). Everything in
 * the file but those strings is blanked, keeping the line breaks, so a violation is reported at its own
 * line and column of the TypeScript file.
 */
function parse(source, options) {
  const code = String(source);
  const file = ts.createSourceFile(
    options?.from ?? 'component.ts',
    code,
    ts.ScriptTarget.Latest,
    true,
  );
  const ranges = [];
  const collect = (node) => {
    if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) {
      ranges.push([node.getStart(file) + 1, node.getEnd() - 1]);
    } else if (ts.isArrayLiteralExpression(node)) {
      node.elements.forEach(collect);
    }
  };
  const visit = (node) => {
    if (
      ts.isPropertyAssignment(node) &&
      node.name.getText(file) === 'styles' &&
      ts.isDecorator(node.parent.parent.parent)
    ) {
      collect(node.initializer);
    } else if (isMarkedCss(node, code)) {
      collect(node);
    }
    ts.forEachChild(node, visit);
  };
  visit(file);

  let masked = code.replace(/[^\n]/g, ' ');
  for (const [start, end] of ranges) {
    masked =
      masked.slice(0, start) + code.slice(start, end) + masked.slice(end);
  }
  return postcss.parse(masked, options);
}

export default { parse, stringify: postcss.stringify };
