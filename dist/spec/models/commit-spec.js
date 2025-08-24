'use strict';

var index = require('../../index-TiRHOGwH.js');
var lib_models_commit = require('../../lib/models/commit.js');
var spec_builder_commit = require('../builder/commit.js');
require('../../_commonjsHelpers-Cfy8GtE8.js');
require('../../lib/models/author.js');
require('../../lib/models/patch/builder.js');
require('../../lib/models/patch/file.js');
require('../../lib/models/patch/file-patch.js');
require('../../event-kit-C8-2dERA.js');
require('../../helpers-DimZuspN.js');
require('atom');
require('../../index-Bd1Ept0Z.js');
require('fs');
require('constants');
require('stream');
require('util');
require('assert');
require('path');
require('os');
require('events');
require('../../solid-z-Hc6QoT.js');
require('../../lib/atom/pane-item.js');
require('../../web-A_fTijwr.js');
require('../../lib/atom/uri-pattern.js');
require('url');
require('../../lib/items/stub-item.js');
require('../../index-Cpnpdtc7.js');
require('../../lib/views/loading-view.js');
require('../../index-Br9Te2i6.js');
require('../../lib/atom/commands.js');
require('../../lib/atom/octicon.js');
require('../../lib/atom/button.js');
require('../../lib/views/file-patch-meta-view.js');
require('../../lib/atom/keystroke.js');
require('../../lib/items/commit-detail-item.js');
require('../../lib/containers/commit-detail-container.js');
require('../../lib/views/observe-model.js');
require('../../lib/models/model-observer.js');
require('../../lib/controllers/commit-detail-controller.js');
require('../../lib/views/commit-detail-view.js');
require('../../index-CtnYcQC_.js');
require('../../moment-CqgAsJ81.js');
require('../../lib/items/issueish-detail-item.js');
require('../../lib/models/patch/patch-buffer.js');
require('../../lib/models/patch/patch.js');
require('../../lib/models/patch/hunk.js');
require('../../lib/models/patch/region.js');
require('../../lib/models/patch/multi-file-patch.js');
require('../builder/patch.js');

describe('Commit', () => {
  describe('isBodyLong()', () => {
    it('returns false if the commit message body is short', () => {
      let commit = spec_builder_commit.commitBuilder().messageBody('short').build();
      expect(commit.isBodyLong()).toBe(false);
    });
    it('returns true if the commit message body is long', () => {
      let messageBody = index.dedent`
      Lorem ipsum dolor sit amet, et his justo deleniti, omnium fastidii adversarium at has. Mazim alterum sea ea,
      essent malorum persius ne mei. Nam ea tempor qualisque, modus doming te has. Affert dolore albucius te vis, eam
      tantas nullam corrumpit ad, in oratio luptatum eleifend vim.

      Ea salutatus contentiones eos. Eam in veniam facete volutpat, solum appetere adversarium ut quo. Vel cu appetere
      urbanitas, usu ut aperiri mediocritatem, alia molestie urbanitas cu qui. Velit antiopam erroribus no eum,
      scripta iudicabit ne nam, in duis clita commodo sit.

      Assum sensibus oportere te vel, vis semper evertitur definiebas in. Tamquam feugiat comprehensam ut his, et eum
      voluptua ullamcorper, ex mei debitis inciderint. Sit discere pertinax te, an mei liber putant. Ad doctus
      tractatos ius, duo ad civibus alienum, nominati voluptaria sed an. Libris essent philosophia et vix. Nusquam
      reprehendunt et mea. Ea eius omnes voluptua sit.

      No cum illud verear efficiantur. Id altera imperdiet nec. Noster audiam accusamus mei at, no zril libris nemore
      duo, ius ne rebum doctus fuisset. Legimus epicurei in sit, esse purto suscipit eu qui, oporteat deserunt
      delicatissimi sea in. Est id putent accusata convenire, no tibique molestie accommodare quo, cu est fuisset
      offendit evertitur.
      `;
      const commit = spec_builder_commit.commitBuilder().messageBody(messageBody).build();
      expect(commit.isBodyLong()).toBe(true);
    });
    it('returns true if the commit message body contains too many newlines', function () {
      let messageBody = 'a\n';
      for (let i = 0; i < 50; i++) {
        messageBody += 'a\n';
      }
      const commit = spec_builder_commit.commitBuilder().messageBody(messageBody).build();
      expect(commit.isBodyLong()).toBe(true);
    });
    it('returns false for a null commit', function () {
      expect(lib_models_commit.NULL_COMMIT.isBodyLong()).toBe(false);
    });
  });
  describe('abbreviatedBody()', () => {
    it('returns the message body as-is when the body is short', () => {
      const commit = spec_builder_commit.commitBuilder().messageBody('short').build();
      expect(commit.abbreviatedBody()).toEqual('short');
    });
    it('truncates the message body at the last paragraph boundary before the cutoff if one is present', () => {
      const body = index.dedent`
        Lorem ipsum dolor sit amet, et his justo deleniti, omnium fastidii adversarium at has. Mazim alterum sea ea,
        essent malorum persius ne mei.

        Nam ea tempor qualisque, modus doming te has. Affert dolore albucius te vis, eam tantas nullam corrumpit ad, in
        oratio luptatum eleifend vim.

        Ea salutatus contentiones eos. Eam in veniam facete volutpat, solum appetere adversarium ut quo. Vel cu appetere
        urbanitas, usu ut aperiri mediocritatem, alia molestie urbanitas cu qui.

        Velit antiopam erroribus no eu|m, scripta iudicabit ne nam, in duis clita commodo sit. Assum sensibus oportere
        te vel, vis semper evertitur definiebas in. Tamquam feugiat comprehensam ut his, et eum voluptua ullamcorper, ex
        mei debitis inciderint. Sit discere pertinax te, an mei liber putant. Ad doctus tractatos ius, duo ad civibus
        alienum, nominati voluptaria sed an. Libris essent philosophia et vix. Nusquam reprehendunt et mea. Ea eius
        omnes voluptua sit.
      `;
      const commit = spec_builder_commit.commitBuilder().messageBody(body).build();
      let expected = index.dedent`
        Lorem ipsum dolor sit amet, et his justo deleniti, omnium fastidii adversarium at has. Mazim alterum sea ea,
        essent malorum persius ne mei.

        Nam ea tempor qualisque, modus doming te has. Affert dolore albucius te vis, eam tantas nullam corrumpit ad, in
        oratio luptatum eleifend vim.
        …
      `;
      expect(commit.abbreviatedBody()).toEqual(expected);
    });
    it('truncates the message body at the nearest word boundary before the cutoff if one is present', () => {
      // The | is at the 400-character mark.
      const body = index.dedent`
        Lorem ipsum dolor sit amet, et his justo deleniti, omnium fastidii adversarium at has. Mazim alterum sea ea,
        essent malorum persius ne mei. Nam ea tempor qualisque, modus doming te has. Affert dolore albucius te vis, eam
        tantas nullam corrumpit ad, in oratio luptatum eleifend vim. Ea salutatus contentiones eos. Eam in veniam facete
        volutpat, solum appetere adversarium ut quo. Vel cu appetere urban|itas, usu ut aperiri mediocritatem, alia
        molestie urbanitas cu qui. Velit antiopam erroribus no eum, scripta iudicabit ne nam, in duis clita commodo
        sit. Assum sensibus oportere te vel, vis semper evertitur definiebas in. Tamquam feugiat comprehensam ut his, et
        eum voluptua ullamcorper, ex mei debitis inciderint. Sit discere pertinax te, an mei liber putant. Ad doctus
        tractatos ius, duo ad civibus alienum, nominati voluptaria sed an. Libris essent philosophia et vix. Nusquam
        reprehendunt et mea. Ea eius omnes voluptua sit. No cum illud verear efficiantur. Id altera imperdiet nec.
        Noster audiam accusamus mei at, no zril libris nemore duo, ius ne rebum doctus fuisset. Legimus epicurei in
        sit, esse purto suscipit eu qui, oporteat deserunt delicatissimi sea in. Est id putent accusata convenire, no
        tibique molestie accommodare quo, cu est fuisset offendit evertitur.
      `;
      const commit = spec_builder_commit.commitBuilder().messageBody(body).build();
      expect(commit.abbreviatedBody()).toEqual(index.dedent`
        Lorem ipsum dolor sit amet, et his justo deleniti, omnium fastidii adversarium at has. Mazim alterum sea ea,
        essent malorum persius ne mei. Nam ea tempor qualisque, modus doming te has. Affert dolore albucius te vis, eam
        tantas nullam corrumpit ad, in oratio luptatum eleifend vim. Ea salutatus contentiones eos. Eam in veniam facete
        volutpat, solum appetere adversarium ut quo. Vel cu appetere…
      `);
    });
    it('truncates the message body at the character cutoff if no word or paragraph boundaries can be found', () => {
      // The | is at the 400-character mark.
      const body = 'Loremipsumdolorsitametethisjustodelenitiomniumfastidiiadversariumathas' + 'MazimalterumseaeaessentmalorumpersiusnemeiNameatemporqualisquemodusdomingtehasAffertdolore' + 'albuciusteviseamtantasnullamcorrumpitadinoratioluptatumeleifendvimEasalutatuscontentioneseos' + 'EaminveniamfacetevolutpatsolumappetereadversariumutquoVelcuappetereurbanitasusuutaperiri' + 'mediocritatemaliamolestieurbanitascuquiVelitantiopamerroribu|snoeumscriptaiudicabitnenamin' + 'duisclitacommodositAssumsensibusoporteretevelvissemperevertiturdefiniebasinTamquamfeugiat' + 'comprehensamuthiseteumvoluptuaullamcorperexmeidebitisinciderintSitdiscerepertinaxteanmei' + 'liberputantAddoctustractatosiusduoadcivibusalienumnominativoluptariasedanLibrisessent' + 'philosophiaetvixNusquamreprehenduntetmeaEaeiusomnesvoluptuasitNocumilludverearefficianturId' + 'alteraimperdietnecNosteraudiamaccusamusmeiatnozrillibrisnemoreduoiusnerebumdoctusfuisset' + 'LegimusepicureiinsitessepurtosuscipiteuquioporteatdeseruntdelicatissimiseainEstidputent' + 'accusataconvenirenotibiquemolestieaccommodarequocuestfuissetoffenditevertitur';
      // Note that the elision happens one character before the 400-mark to
      // leave room for the "…".
      const commit = spec_builder_commit.commitBuilder().messageBody(body).build();
      expect(commit.abbreviatedBody()).toEqual('Loremipsumdolorsitametethisjustodelenitiomniumfastidiiadversariumathas' + 'MazimalterumseaeaessentmalorumpersiusnemeiNameatemporqualisquemodusdomingtehasAffertdolore' + 'albuciusteviseamtantasnullamcorrumpitadinoratioluptatumeleifendvimEasalutatuscontentioneseos' + 'EaminveniamfacetevolutpatsolumappetereadversariumutquoVelcuappetereurbanitasusuutaperiri' + 'mediocritatemaliamolestieurbanitascuquiVelitantiopamerrorib…');
    });
    it('truncates the message body when it contains too many newlines', () => {
      let messageBody = '';
      for (let i = 0; i < 50; i++) {
        messageBody += `${i}\n`;
      }
      const commit = spec_builder_commit.commitBuilder().messageBody(messageBody).build();
      expect(commit.abbreviatedBody()).toEqual('0\n1\n2\n3\n4\n5\n…');
    });
  });
  it('returns the author name', function () {
    const authorName = 'Tilde Ann Thurium';
    const commit = spec_builder_commit.commitBuilder().addAuthor('email', authorName).build();
    expect(commit.getAuthorName()).toBe(authorName);
  });
  describe('isEqual()', function () {
    it('returns true when commits are identical', function () {
      const a = spec_builder_commit.commitBuilder().sha('01234').addAuthor('me@email.com', 'me').authorDate(0).messageSubject('subject').messageBody('body').addCoAuthor('me@email.com', 'name').setMultiFileDiff().build();
      const b = spec_builder_commit.commitBuilder().sha('01234').addAuthor('me@email.com', 'me').authorDate(0).messageSubject('subject').messageBody('body').addCoAuthor('me@email.com', 'name').setMultiFileDiff().build();
      expect(a.isEqual(b)).toBe(true);
    });
    it('returns false if a directly comparable attribute differs', function () {
      const a = spec_builder_commit.commitBuilder().sha('01234').build();
      const b = spec_builder_commit.commitBuilder().sha('56789').build();
      expect(a.isEqual(b)).toBe(false);
    });
    it('returns false if author differs', function () {
      const a = spec_builder_commit.commitBuilder().addAuthor('Tilde Ann Thurium', 'tthurium@gmail.com').build();
      const b = spec_builder_commit.commitBuilder().addAuthor('Vanessa Yuen', 'vyuen@gmail.com').build();
      expect(a.isEqual(b)).toBe(false);
    });
    it('returns false if a co-author differs', function () {
      const a = spec_builder_commit.commitBuilder().addCoAuthor('me@email.com', 'me').build();
      const b0 = spec_builder_commit.commitBuilder().addCoAuthor('me@email.com', 'me').addCoAuthor('extra@email.com', 'extra').build();
      expect(a.isEqual(b0)).toBe(false);
      const b1 = spec_builder_commit.commitBuilder().addCoAuthor('me@email.com', 'different').build();
      expect(a.isEqual(b1)).toBe(false);
    });
    it('returns false if the diff... differs', function () {
      const a = spec_builder_commit.commitBuilder().setMultiFileDiff(mfp => {
        mfp.addFilePatch(fp => {
          fp.addHunk(hunk => hunk.unchanged('-').added('plus').deleted('minus').unchanged('-'));
        });
      }).build();
      const b = spec_builder_commit.commitBuilder().setMultiFileDiff(mfp => {
        mfp.addFilePatch(fp => {
          fp.addHunk(hunk => hunk.unchanged('-').added('different').deleted('patch').unchanged('-'));
        });
      }).build();
      expect(a.isEqual(b)).toBe(false);
    });
  });
});
