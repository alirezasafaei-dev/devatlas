import type { Node } from "ts-morph";
import {
  Project,
  SyntaxKind,
  type FunctionDeclaration,
  type MethodDeclaration,
} from "ts-morph";

import type { GraphNode, NodeType } from "../types/index.js";

export interface ParsedFile {
  path: string;
  nodes: GraphNode[];
  imports: string[];
  exports: string[];
}

export class ASTParser {
  private project: Project;

  constructor() {
    this.project = new Project({
      compilerOptions: {
        target: 3, // ES2022
        module: 99, // ESNext
        moduleResolution: 99, // Bundler
        strict: true,
        esModuleInterop: true,
        skipLibCheck: true,
      },
      skipAddingFilesFromTsConfig: true,
    });
  }

  parseFile(filePath: string, content: string): ParsedFile {
    const sourceFile = this.project.createSourceFile(filePath, content, {
      overwrite: true,
    });
    const nodes: GraphNode[] = [];
    const imports: string[] = [];
    const exports: string[] = [];

    // Create a node for the file itself
    const fileNode: GraphNode = {
      id: filePath,
      type: "file",
      name: filePath.split("/").pop() || filePath,
      path: filePath,
      language: this.detectLanguage(filePath),
      metadata: {
        lineCount: sourceFile.getEndLineNumber(),
      },
      lineCount: sourceFile.getEndLineNumber(),
    };
    nodes.push(fileNode);

    // Extract imports
    sourceFile.getImportDeclarations().forEach((imp) => {
      const moduleSpecifier = imp.getModuleSpecifierValue();
      imports.push(moduleSpecifier);
    });

    // Extract exports
    sourceFile.getExportDeclarations().forEach((exp) => {
      const moduleSpecifier = exp.getModuleSpecifierValue();
      if (moduleSpecifier) {
        exports.push(moduleSpecifier);
      }
    });

    // Extract functions
    sourceFile.getFunctions().forEach((func) => {
      const name = func.getName();
      if (name) {
        nodes.push(this.createNode(name, "function", filePath, func));
      }
    });

    // Extract classes
    sourceFile.getClasses().forEach((cls) => {
      const name = cls.getName();
      if (name) {
        nodes.push(this.createNode(name, "class", filePath, cls));

        // Extract methods
        cls.getMethods().forEach((method) => {
          const methodName = method.getName();
          nodes.push(
            this.createNode(
              `${name}.${methodName}`,
              "function",
              filePath,
              method,
            ),
          );
        });

        // Extract properties
        cls.getProperties().forEach((prop) => {
          const propName = prop.getName();
          nodes.push(
            this.createNode(`${name}.${propName}`, "type", filePath, prop),
          );
        });
      }
    });

    // Extract interfaces
    sourceFile.getInterfaces().forEach((iface) => {
      const name = iface.getName();
      if (name) {
        nodes.push(this.createNode(name, "interface", filePath, iface));
      }
    });

    // Extract type aliases
    sourceFile.getTypeAliases().forEach((typeAlias) => {
      const name = typeAlias.getName();
      if (name) {
        nodes.push(this.createNode(name, "type", filePath, typeAlias));
      }
    });

    // Extract enums
    sourceFile.getEnums().forEach((enumDecl) => {
      const name = enumDecl.getName();
      if (name) {
        nodes.push(this.createNode(name, "enum", filePath, enumDecl));
      }
    });

    // Detect NestJS patterns
    this.detectNestJSPatterns(sourceFile, filePath, nodes);

    // Detect Next.js patterns
    this.detectNextJSPatterns(sourceFile, filePath, nodes);

    return { path: filePath, nodes, imports, exports };
  }

  computeCyclomaticComplexity(
    node: FunctionDeclaration | MethodDeclaration,
  ): number {
    let complexity = 1;
    node.forEachDescendant((descendant) => {
      const kind = descendant.getKind();
      if (
        kind === SyntaxKind.IfStatement ||
        kind === SyntaxKind.ForStatement ||
        kind === SyntaxKind.ForInStatement ||
        kind === SyntaxKind.ForOfStatement ||
        kind === SyntaxKind.WhileStatement ||
        kind === SyntaxKind.DoStatement ||
        kind === SyntaxKind.SwitchStatement ||
        kind === SyntaxKind.CaseClause ||
        kind === SyntaxKind.CatchClause
      ) {
        complexity++;
      }
      if (kind === SyntaxKind.BinaryExpression) {
        const op = descendant.asKind(SyntaxKind.BinaryExpression);
        if (op) {
          const token = op.getOperatorToken().getKind();
          if (
            token === SyntaxKind.AmpersandAmpersandToken ||
            token === SyntaxKind.BarBarToken
          ) {
            complexity++;
          }
        }
      }
      if (kind === SyntaxKind.ConditionalExpression) {
        complexity++;
      }
    });
    return complexity;
  }

  computeCognitiveComplexity(
    node: FunctionDeclaration | MethodDeclaration,
  ): number {
    let complexity = 0;
    let nestingLevel = 0;

    const visit = (n: Node): void => {
      n.forEachDescendant((descendant) => {
        const kind = descendant.getKind();

        if (
          kind === SyntaxKind.IfStatement ||
          kind === SyntaxKind.ForStatement ||
          kind === SyntaxKind.ForInStatement ||
          kind === SyntaxKind.ForOfStatement ||
          kind === SyntaxKind.WhileStatement ||
          kind === SyntaxKind.DoStatement ||
          kind === SyntaxKind.SwitchStatement
        ) {
          nestingLevel++;
          complexity += nestingLevel;
        }

        if (kind === SyntaxKind.CaseClause) {
          complexity += nestingLevel + 1;
        }

        if (kind === SyntaxKind.CatchClause) {
          nestingLevel++;
          complexity += nestingLevel;
        }

        if (kind === SyntaxKind.BinaryExpression) {
          const op = descendant.asKind(SyntaxKind.BinaryExpression);
          if (op) {
            const token = op.getOperatorToken().getKind();
            if (
              token === SyntaxKind.AmpersandAmpersandToken ||
              token === SyntaxKind.BarBarToken
            ) {
              complexity++;
            }
          }
        }

        if (kind === SyntaxKind.ConditionalExpression) {
          nestingLevel++;
          complexity += nestingLevel;
        }

        const isBlockEnd =
          kind === SyntaxKind.Block ||
          kind === SyntaxKind.SwitchStatement ||
          kind === SyntaxKind.IfStatement ||
          kind === SyntaxKind.ForStatement ||
          kind === SyntaxKind.ForInStatement ||
          kind === SyntaxKind.ForOfStatement ||
          kind === SyntaxKind.WhileStatement ||
          kind === SyntaxKind.DoStatement ||
          kind === SyntaxKind.CatchClause ||
          kind === SyntaxKind.ConditionalExpression;

        if (isBlockEnd && nestingLevel > 0) {
          const parentKind = descendant.getParent()?.getKind();
          if (
            parentKind !== SyntaxKind.CaseClause &&
            parentKind !== SyntaxKind.DefaultClause
          ) {
            nestingLevel--;
          }
        }
      });
    };

    visit(node);
    return complexity;
  }

  private createNode(
    name: string,
    type: NodeType,
    filePath: string,
    node: Node,
  ): GraphNode {
    const startLine = node.getStartLineNumber();
    const endLine = node.getEndLineNumber();
    const lineCount = endLine - startLine + 1;

    let complexity: number | undefined;
    const kind = node.getKind();
    if (
      kind === SyntaxKind.FunctionDeclaration ||
      kind === SyntaxKind.MethodDeclaration
    ) {
      complexity = this.computeCyclomaticComplexity(
        node as unknown as FunctionDeclaration,
      );
    }

    return {
      id: `${filePath}::${name}`,
      type,
      name,
      path: filePath,
      language: this.detectLanguage(filePath),
      metadata: {
        startLine,
        endLine,
        lineCount,
      },
      lineCount,
      complexity,
    };
  }

  private detectLanguage(filePath: string): string {
    if (filePath.endsWith(".ts") || filePath.endsWith(".tsx"))
      return "typescript";
    if (filePath.endsWith(".js") || filePath.endsWith(".jsx"))
      return "javascript";
    return "unknown";
  }

  private detectNestJSPatterns(
    sourceFile: ReturnType<Project["createSourceFile"]>,
    filePath: string,
    nodes: GraphNode[],
  ): void {
    // Detect controllers
    sourceFile.getClasses().forEach((cls) => {
      const decorators = cls.getDecorators();
      decorators.forEach((dec) => {
        const decName = dec.getFullName();
        if (decName.includes("Controller")) {
          nodes.push(
            this.createNode(
              cls.getName() || "UnknownController",
              "controller",
              filePath,
              cls,
            ),
          );
        }
        if (decName.includes("Injectable") || decName.includes("Service")) {
          nodes.push(
            this.createNode(
              cls.getName() || "UnknownService",
              "service",
              filePath,
              cls,
            ),
          );
        }
      });
    });
  }

  private detectNextJSPatterns(
    sourceFile: ReturnType<Project["createSourceFile"]>,
    filePath: string,
    nodes: GraphNode[],
  ): void {
    // Detect route handlers (page.tsx, layout.tsx)
    if (
      filePath.includes("/app/") &&
      (filePath.endsWith("page.tsx") || filePath.endsWith("layout.tsx"))
    ) {
      const defaultExport = sourceFile.getDefaultExportSymbol();
      if (defaultExport) {
        const routePath = this.extractRoutePath(filePath);
        nodes.push(this.createNode(routePath, "route", filePath, sourceFile));
      }
    }
  }

  private extractRoutePath(filePath: string): string {
    const appIndex = filePath.indexOf("/app/");
    if (appIndex === -1) return filePath;

    const appPath = filePath.substring(appIndex + 5);
    const parts = appPath
      .split("/")
      .filter(
        (p) =>
          p && !p.startsWith("[") && !p.endsWith(".tsx") && !p.endsWith(".ts"),
      );

    return `/${parts.join("/")}`;
  }
}
