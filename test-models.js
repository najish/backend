
'use strict';

const { Model } = require('sequelize');
const { sequelize, models } = require('./models/index.js');

const separator = '='.repeat(75);

let validModels = 0;
let failedModels = 0;
let validAssociations = 0;
let failedAssociations = 0;
let reciprocalChecks = 0;

console.log('\n' + separator);
console.log('       E-COMMERCE SEQUELIZE MODEL INITIALIZATION TEST');
console.log(separator);

// TEST 1: Model registration
console.log('\n[TEST 1] MODEL REGISTRATION\n');

const modelNames = Object.keys(models);

for (const [name, model] of Object.entries(models)) {
  const isValid =
    typeof model === 'function' &&
    model.prototype instanceof Model;

  if (isValid) {
    console.log(`[PASS] ${name} initialized successfully`);
    validModels++;
  } else {
    console.log(`[FAIL] ${name} is not a valid Sequelize model`);
    failedModels++;
  }
}

console.log(`\nRegistered models: ${modelNames.length}`);

// TEST 2: Association validation
console.log('\n' + separator);
console.log('[TEST 2] ASSOCIATION VALIDATION');
console.log(separator);

for (const [sourceName, sourceModel] of Object.entries(models)) {
  console.log(`\nMODEL: ${sourceName}`);

  const associations = Object.values(
    sourceModel.associations || {}
  );

  if (associations.length === 0) {
    console.log('  [INFO] No associations defined');
    continue;
  }

  for (const association of associations) {
    const targetModel = association.target;
    const targetName = targetModel?.name || 'Unknown';
    const alias = association.as;
    const foreignKey = association.foreignKey;
    const associationType = association.associationType;

    const targetRegistered = Object.values(models).includes(
      targetModel
    );

    // belongsTo stores its FK on the source model.
    // hasOne and hasMany store their FK on the target model.
    let foreignKeyOwner;

    if (associationType === 'BelongsTo') {
      foreignKeyOwner = sourceModel;
    } else if (
      associationType === 'HasOne' ||
      associationType === 'HasMany'
    ) {
      foreignKeyOwner = targetModel;
    }

    const foreignKeyExists =
      foreignKey &&
      foreignKeyOwner?.rawAttributes?.[foreignKey];

    const passed = targetRegistered && Boolean(foreignKeyExists);

    if (passed) {
      console.log(
        `  [PASS] ${associationType} | ` +
        `${sourceName}.${alias} -> ${targetName} | FK: ${foreignKey}`
      );
      validAssociations++;
    } else {
      console.log(
        `  [FAIL] ${associationType} | ` +
        `${sourceName}.${alias} -> ${targetName} | FK: ${foreignKey}`
      );

      if (!targetRegistered) {
        console.log('         Association target is not registered');
      }

      if (!foreignKeyExists) {
        console.log(
          `         Foreign key "${foreignKey}" not found ` +
          `on the expected model`
        );
      }

      failedAssociations++;
    }
  }
}

// TEST 3: Reciprocal association validation
console.log('\n' + separator);
console.log('[TEST 3] ASSOCIATION TARGET CONSISTENCY');
console.log(separator);

for (const [sourceName, sourceModel] of Object.entries(models)) {
  for (const association of Object.values(
    sourceModel.associations || {}
  )) {
    const targetModel = association.target;

    const reciprocalExists = Object.values(
      targetModel.associations || {}
    ).some(
      (reverseAssociation) =>
        reverseAssociation.target === sourceModel
    );

    if (reciprocalExists) {
      console.log(
        `[PASS] ${sourceName}.${association.as} ` +
        'has a reciprocal association'
      );
    } else {
      console.log(
        `[INFO] ${sourceName}.${association.as} ` +
        'has no reciprocal association'
      );
    }

    reciprocalChecks++;
  }
}

// FINAL SUMMARY
console.log('\n' + separator);
console.log('                 FINAL TEST SUMMARY');
console.log(separator);

console.log(`Total registered models:       ${modelNames.length}`);
console.log(`Valid models:                  ${validModels}`);
console.log(`Failed models:                 ${failedModels}`);
console.log(`Valid associations:            ${validAssociations}`);
console.log(`Failed associations:           ${failedAssociations}`);
console.log(`Association target checks:     ${reciprocalChecks}`);

const success =
  failedModels === 0 &&
  failedAssociations === 0;

console.log(separator);

console.log(
  success
    ? '\n[SUCCESS] All model and association checks passed.'
    : '\n[FAILED] Please fix the errors shown above.'
);

console.log('\nDatabase schema was not modified.');
console.log('No sequelize.sync() was executed.\n');

sequelize.close()
  .then(() => {
    process.exitCode = success ? 0 : 1;
  })
  .catch((error) => {
    console.error('Error closing Sequelize:', error.message);
    process.exitCode = 1;
  });
