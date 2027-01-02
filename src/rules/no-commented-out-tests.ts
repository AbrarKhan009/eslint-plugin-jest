import type { TSESTree } from '@typescript-eslint/utils';
import { createRule } from './utils';

function hasTests(node: TSESTree.Comment) {
  // matches `it(`, and `it.only (` as a member can't be part of a sentence
  const isTest =
    /^\s*[xf]?(?:test|it|describe)(?:(?:\.\w+|\[['"]\w+['"]\])\s*)?\(/mu;

  // matches `it (` if there is also a callback, as otherwise it could be a
  // sentence like "it (see below) is ..."
  const isTestWithSpace =
    /^\s*[xf]?(?:test|it|describe)\s+\(\s*.*(?:=>|\bfunction\s*\()/mu;

  return isTest.test(node.value) || isTestWithSpace.test(node.value);
}

export default createRule({
  name: __filename,
  meta: {
    docs: {
      description: 'Disallow commented out tests',
    },
    messages: {
      commentedTests: 'Do not comment out tests',
    },
    schema: [],
    type: 'suggestion',
  },
  defaultOptions: [],
  create(context) {
    const { sourceCode } = context;

    function checkNode(node: TSESTree.Comment) {
      if (!hasTests(node)) {
        return;
      }

      context.report({ messageId: 'commentedTests', node });
    }

    return {
      Program() {
        const comments = sourceCode.getAllComments();

        comments.forEach(checkNode);
      },
    };
  },
});
